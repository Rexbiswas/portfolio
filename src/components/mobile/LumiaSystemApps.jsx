import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Folder, FileText, ChevronLeft, Send, Trash2, Search, Mic, MicOff, MapPin, Sun, Moon, Cloud, CloudRain, CloudSnow, CloudLightning, CloudFog, FolderPlus, FilePlus, Edit3, Copy, Scissors, ClipboardPaste, Info, LayoutGrid, List, Volume2, VolumeX } from 'lucide-react';
import { getMobileRegistryApps, getMobileAppClassification } from '../../registry/appRegistry';
import { DEFAULT_WEATHER_COORDS, readCachedWeather, fetchLiveWeather, getExactGpsCoords, resolveLocationName } from '../../services/weatherService';
import { buildFileMetadata, formatFileSize } from '../../system/filesystem/fileMetadata';
import { useStore } from '../../store';
import { useSettingsStore } from '../../system/settings/settingsStore';
import { useFilesystemStore } from '../../system/filesystem/filesystemStore';
import { executeTerminalCommand } from '../../apps/terminal/terminalCommands';
import {
  LUMIA_ACCENT_PRESETS,
  LUMIA_LOCK_WALLPAPERS,
  LUMIA_PHONE_COLORS,
  useLumiaStore,
} from '../../system/mobile/lumiaStore';
import { portfolioData } from '../../data/portfolioData';
import { streamOsAiMessage, getOsAiSuggestedActions } from '../../services/osAiClient';
import { useVoiceInput } from '../../hooks/useVoiceInput';
import { useJarvisVoice } from '../../hooks/useJarvisVoice';

const OsAiNeuralWave = ({ isStreaming, isListening, isSpeaking, pulseSignal }) => {
  const canvasRef = useRef(null);
  const energyRef = useRef(0.35);
  const activeRef = useRef(isStreaming || isListening || isSpeaking);
  const reducedMotion = useSettingsStore((s) => Boolean(s.settings.accessibility?.reducedMotion));

  useEffect(() => {
    activeRef.current = isStreaming || isListening || isSpeaking;
    if (isStreaming || isListening || isSpeaking) {
      energyRef.current = Math.max(energyRef.current, 0.9);
    }
  }, [isStreaming, isListening, isSpeaking]);

  useEffect(() => {
    if (pulseSignal > 0) {
      energyRef.current = Math.min(1.65, energyRef.current + 0.35);
    }
  }, [pulseSignal]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId = 0;
    let phase = 0;

    const renderFrame = () => {
      const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;
      const width = canvas.clientWidth || 320;
      const height = canvas.clientHeight || 170;
      if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const targetEnergy = activeRef.current ? 1.0 : 0.38;
      energyRef.current += (targetEnergy - energyRef.current) * 0.08;
      const energy = energyRef.current;

      const cols = 64;
      const strands = 11;
      const midY = height * 0.5;

      for (let c = 0; c < cols; c++) {
        const u = c / (cols - 1);
        const x = u * width;
        const envelope = Math.sin(u * Math.PI);

        for (let s = 0; s < strands; s++) {
          const strandNorm = s / (strands - 1) - 0.5;
          const wave1 = Math.sin(u * 7.2 - phase + strandNorm * 1.35);
          const wave2 = Math.cos(u * 4.1 + phase * 0.7 - strandNorm * 2.1);
          const amp = (24 + energy * 24) * (0.35 + 0.65 * envelope);
          const y = midY + (wave1 * 0.68 + wave2 * 0.32) * amp + strandNorm * 18 * Math.sin(u * 5 + phase * 0.4);

          const depth = 0.45 + 0.55 * (1 - Math.abs(strandNorm) * 1.4);
          const radius = (1.1 + energy * 0.55) * depth;
          const alpha = Math.min(0.95, (0.28 + energy * 0.42) * depth * (0.3 + 0.7 * envelope));

          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fillStyle = s % 2 === 0
            ? `rgba(72, 232, 255, ${alpha.toFixed(3)})`
            : `rgba(0, 156, 255, ${alpha.toFixed(3)})`;
          ctx.fill();
        }
      }

      if (!reducedMotion) {
        phase += 0.032 + (activeRef.current ? 0.035 : 0);
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  return (
    <div className="lumia-neural-wave-wrap" aria-hidden="true">
      <canvas ref={canvasRef} className="lumia-neural-wave-canvas" />
      <div className="lumia-neural-wave-label">
        {isListening ? 'LISTENING' : isStreaming ? 'STREAMING' : isSpeaking ? 'SPEAKING' : 'SYNCED'}
      </div>
    </div>
  );
};

const INITIAL_MOBILE_OSAI_MSG = {
  id: 'init',
  role: 'assistant',
  text: `Persona AI Shell initialized for ${portfolioData.profile.name}. Ask about skills, projects, experience, education, contact, or general development topics.`,
};

export const MobileOsAiApp = ({ onOpenApp }) => {
  const [messages, setMessages] = useState([INITIAL_MOBILE_OSAI_MSG]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [pulseSignal, setPulseSignal] = useState(0);
  const [statusNote, setStatusNote] = useState('');
  const endRef = useRef(null);
  const abortControllerRef = useRef(null);
  const activeReqIdRef = useRef(0);
  const submitMessageRef = useRef(null);

  const {
    voiceEnabled,
    toggleVoice,
    isSpeaking,
    speak,
    stopSpeaking,
  } = useJarvisVoice({ enabledByDefault: true });

  const { isSupported: voiceSupported, isListening, stopListening, toggleListening } = useVoiceInput({
    onTranscript: (text, isFinal) => {
      setInput(text);
      setPulseSignal((n) => n + 1);
      if (isFinal) {
        submitMessageRef.current?.(text);
      }
    },
    onError: (msg) => setStatusNote(msg),
  });

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      abortControllerRef.current = null;
    };
  }, []);

  const handleClear = () => {
    stopListening();
    stopSpeaking();
    activeReqIdRef.current += 1;
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsStreaming(false);
    setStatusNote('');
    setInput('');
    setMessages([INITIAL_MOBILE_OSAI_MSG]);
  };

  const submitMessage = async (rawText) => {
    stopListening();
    stopSpeaking();
    const trimmed = (rawText ?? input).trim();
    if (!trimmed || isStreaming) return;

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const reqId = activeReqIdRef.current + 1;
    activeReqIdRef.current = reqId;

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: trimmed };
    const assistantId = `a-${Date.now() + 1}`;
    const assistantMsg = { id: assistantId, role: 'assistant', text: '', streaming: true };

    const historySnapshot = messages;
    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setInput('');
    setIsStreaming(true);
    setStatusNote('');

    await streamOsAiMessage({
      message: trimmed,
      history: historySnapshot,
      signal: controller.signal,
      onToken: (token) => {
        if (activeReqIdRef.current !== reqId) return;
        setPulseSignal((n) => n + 1);
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, text: m.text + token } : m))
        );
      },
      onDone: () => {
        if (activeReqIdRef.current !== reqId) return;
        let spokenText = '';
        setMessages((prev) =>
          prev.map((m) => {
            if (m.id !== assistantId) return m;
            spokenText = m.text;
            return { ...m, streaming: false, actions: getOsAiSuggestedActions(trimmed, m.text) };
          })
        );
        speak(spokenText);
        setIsStreaming(false);
        abortControllerRef.current = null;
      },
      onFallback: ({ reason, interrupted, text }) => {
        if (activeReqIdRef.current !== reqId) return;
        const prefix = interrupted ? '[Stream interrupted — Local CV Fallback]\n\n' : '';
        const finalText = `${prefix}${text}`;
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, text: finalText, streaming: false, fallback: true, actions: getOsAiSuggestedActions(trimmed, finalText) }
              : m
          )
        );
        speak(text);
        setStatusNote(reason);
        setIsStreaming(false);
        abortControllerRef.current = null;
      },
    });

    if (activeReqIdRef.current === reqId) {
      setIsStreaming(false);
    }
  };

  submitMessageRef.current = submitMessage;

  const handleSend = (e) => {
    e.preventDefault();
    submitMessage(input);
  };

  return (
    <div className="lumia-osai-shell">
      <div className="lumia-osai-topbar">
        <span style={{ fontSize: 13, color: 'var(--lumia-text-muted)' }}>
          {isListening ? 'Listening for voice command...' : isStreaming ? 'Streaming response...' : isSpeaking ? 'Speaking...' : statusNote || 'Persona AI Knowledge Shell'}
        </span>
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            type="button"
            className={`lumia-metro-btn ${voiceEnabled ? 'primary' : ''}`}
            style={{ minHeight: 32, padding: '4px 10px' }}
            onClick={toggleVoice}
            title={voiceEnabled ? 'Mute Jarvis voice' : 'Enable Jarvis voice'}
            aria-label={voiceEnabled ? 'Mute Jarvis voice' : 'Enable Jarvis voice'}
          >
            {voiceEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />}
          </button>
          <button
            type="button"
            className="lumia-metro-btn"
            style={{ minHeight: 32, padding: '4px 12px' }}
            onClick={handleClear}
          >
            <Trash2 size={13} /> Clear
          </button>
        </div>
      </div>

      <div className="lumia-osai-scroll">
        <OsAiNeuralWave isStreaming={isStreaming} isListening={isListening} isSpeaking={isSpeaking} pulseSignal={pulseSignal} />

        <div className="lumia-osai-messages">
          {messages.map((m) => (
            <div
              key={m.id}
              className="lumia-card"
              style={{
                borderLeftColor: m.role === 'user' ? '#888888' : 'var(--lumia-accent)',
                whiteSpace: 'pre-wrap',
                fontSize: 14,
                lineHeight: 1.48,
                marginBottom: 8,
              }}
            >
              <div className="lumia-app-kicker">
                {m.role === 'user' ? 'YOU' : m.streaming ? 'PERSONA AI · STREAMING' : 'PERSONA AI'}
              </div>
              <div style={{ marginTop: 4 }}>
                {m.text || (m.streaming ? 'Connecting...' : '')}
              </div>
              {onOpenApp && Array.isArray(m.actions) && m.actions.length > 0 && (
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                  {m.actions.map((act) => (
                    <button
                      key={act.appId}
                      type="button"
                      className="lumia-metro-btn"
                      style={{ minHeight: 28, padding: '3px 10px', fontSize: 11 }}
                      onClick={() => onOpenApp(act.appId)}
                    >
                      {act.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
          <div ref={endRef} />
        </div>
      </div>

      <form onSubmit={handleSend} className="lumia-osai-input-bar">
        <input
          type="text"
          className="lumia-input"
          placeholder={isListening ? 'Listening...' : 'Ask Persona AI...'}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          aria-label="Ask Persona AI"
        />
        <button
          type="button"
          onClick={toggleListening}
          disabled={isStreaming}
          className="lumia-metro-btn"
          style={{
            minWidth: 44,
            backgroundColor: isListening ? '#e51400' : 'transparent',
            borderColor: isListening ? '#e51400' : 'var(--lumia-border)',
            color: isListening ? '#ffffff' : 'var(--lumia-text)',
            opacity: voiceSupported ? 1 : 0.5,
          }}
          title={voiceSupported ? (isListening ? 'Stop voice input' : 'Start voice input') : 'Microphone unsupported in this browser'}
          aria-label={isListening ? 'Stop microphone' : 'Start microphone'}
        >
          {isListening ? <MicOff size={16} /> : <Mic size={16} />}
        </button>
        <button
          type="submit"
          disabled={isStreaming}
          className="lumia-metro-btn primary"
          style={{ minWidth: 46, opacity: isStreaming ? 0.55 : 1 }}
          aria-label="Send message"
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
};

const LumiaToggleSwitch = ({ label, checked, onChange }) => (
  <div className="lumia-toggle-row">
    <div className="lumia-toggle-meta">
      <span className="lumia-toggle-label">{label}</span>
      <span className="lumia-toggle-state">{checked ? 'On' : 'Off'}</span>
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={Boolean(checked)}
      aria-label={label}
      className={`lumia-toggle-switch ${checked ? 'checked' : ''}`}
      onClick={() => onChange(!checked)}
    >
      <span className="lumia-toggle-thumb" />
    </button>
  </div>
);

export const MobileSettingsApp = ({ onLockPhone }) => {
  const lumiaAccent = useStore((s) => s.lumiaAccent);
  const setLumiaAccent = useStore((s) => s.setLumiaAccent);
  const lumiaTheme = useStore((s) => s.lumiaTheme);
  const setLumiaTheme = useStore((s) => s.setLumiaTheme);
  const phoneColor = useStore((s) => s.phoneColor);
  const setPhoneColor = useStore((s) => s.setPhoneColor);

  const tiles = useLumiaStore((s) => s.tiles);
  const resetTiles = useLumiaStore((s) => s.resetTiles);
  const prefs = useLumiaStore((s) => s.prefs);
  const updatePrefs = useLumiaStore((s) => s.updatePrefs);
  const resetPrefs = useLumiaStore((s) => s.resetPrefs);

  const fs = useFilesystemStore((s) => s.fs);
  const accessibility = useSettingsStore((s) => s.settings.accessibility);
  const dateTime = useSettingsStore((s) => s.settings.dateTime);
  const updateSection = useSettingsStore((s) => s.updateSection);

  const [tab, setTab] = useState('system'); // 'system' | 'lumia'
  const [batteryInfo, setBatteryInfo] = useState(null);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.getBattery) return;
    navigator
      .getBattery()
      .then((b) => setBatteryInfo({ level: Math.round(b.level * 100), charging: b.charging }))
      .catch(() => {});
  }, []);

  const fsCount = Object.keys(fs || {}).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          type="button"
          className={`lumia-metro-btn ${tab === 'system' ? 'primary' : ''}`}
          onClick={() => setTab('system')}
        >
          SYSTEM
        </button>
        <button
          type="button"
          className={`lumia-metro-btn ${tab === 'lumia' ? 'primary' : ''}`}
          onClick={() => setTab('lumia')}
        >
          NOKIA LUMIA
        </button>
      </div>

      {tab === 'system' ? (
        <>
          <div className="lumia-card">
            <div className="lumia-app-kicker">START + THEME</div>
            <div style={{ fontSize: 12, color: 'var(--lumia-text-muted)', marginTop: 4 }}>
              Background &amp; Accent Color
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <button
                type="button"
                className={`lumia-metro-btn ${lumiaTheme === 'dark' ? 'primary' : ''}`}
                onClick={() => setLumiaTheme('dark')}
              >
                Dark
              </button>
              <button
                type="button"
                className={`lumia-metro-btn ${lumiaTheme === 'light' ? 'primary' : ''}`}
                onClick={() => setLumiaTheme('light')}
              >
                Light
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8, marginTop: 10 }}>
              {LUMIA_ACCENT_PRESETS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => setLumiaAccent(c.hex)}
                  title={c.name}
                  aria-label={`Set accent ${c.name}`}
                  style={{
                    height: 34,
                    backgroundColor: c.hex,
                    border: lumiaAccent === c.hex ? '2px solid #ffffff' : '1px solid rgba(255,255,255,0.2)',
                    cursor: 'pointer',
                  }}
                />
              ))}
            </div>
          </div>

          <div className="lumia-card">
            <div className="lumia-app-kicker">LOCK SCREEN</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 8 }}>
              {LUMIA_LOCK_WALLPAPERS.map((wp) => (
                <button
                  key={wp.id}
                  type="button"
                  onClick={() => updatePrefs({ lockWallpaper: wp.id })}
                  className="lumia-metro-btn"
                  style={{
                    background: wp.gradient,
                    color: '#ffffff',
                    borderColor: prefs?.lockWallpaper === wp.id ? 'var(--lumia-accent)' : 'rgba(255,255,255,0.25)',
                    borderWidth: prefs?.lockWallpaper === wp.id ? 2 : 1,
                    fontSize: 11,
                  }}
                >
                  {wp.name}
                </button>
              ))}
            </div>
            {onLockPhone && (
              <button
                type="button"
                className="lumia-metro-btn"
                style={{ marginTop: 10 }}
                onClick={onLockPhone}
              >
                Lock Phone Now
              </button>
            )}
          </div>

          <div className="lumia-card">
            <div className="lumia-app-kicker">NETWORK &amp; DATE + TIME</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 }}>
              <LumiaToggleSwitch
                label="Airplane Mode (Simulated)"
                checked={Boolean(prefs?.airplaneMode)}
                onChange={(val) => updatePrefs({ airplaneMode: val })}
              />
              <LumiaToggleSwitch
                label="24-Hour Clock"
                checked={Boolean(dateTime?.format24h)}
                onChange={(val) => updateSection('dateTime', { format24h: val })}
              />
            </div>
          </div>

          <div className="lumia-card">
            <div className="lumia-app-kicker">EASE OF ACCESS</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 }}>
              <LumiaToggleSwitch
                label="Reduced Motion"
                checked={Boolean(accessibility?.reducedMotion)}
                onChange={(val) => updateSection('accessibility', { reducedMotion: val })}
              />
              <LumiaToggleSwitch
                label="Large Text"
                checked={Boolean(accessibility?.largeFont)}
                onChange={(val) => updateSection('accessibility', { largeFont: val })}
              />
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="lumia-card">
            <div className="lumia-app-kicker">LUMIA POLYCARBONATE SHELL</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
              {LUMIA_PHONE_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setPhoneColor(c.id)}
                  className="lumia-metro-btn"
                  style={{
                    minHeight: 34,
                    padding: '4px 10px',
                    borderColor: phoneColor === c.id ? 'var(--lumia-accent)' : 'var(--lumia-border)',
                    borderWidth: phoneColor === c.id ? 2 : 1,
                  }}
                >
                  <span
                    style={{
                      width: 12,
                      height: 12,
                      backgroundColor: c.hex,
                      border: '1px solid rgba(128,128,128,0.6)',
                      display: 'inline-block',
                    }}
                  />
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          <div className="lumia-card">
            <div className="lumia-app-kicker">DISPLAY + GLANCE SCREEN</div>
            <div style={{ marginTop: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                <span>Brightness</span>
                <span>{prefs?.brightness ?? 100}%</span>
              </div>
              <input
                type="range"
                min={50}
                max={100}
                value={prefs?.brightness ?? 100}
                onChange={(e) => updatePrefs({ brightness: Number(e.target.value) })}
                style={{ width: '100%' }}
                aria-label="Screen brightness"
              />
            </div>
            <div style={{ marginTop: 10 }}>
              <LumiaToggleSwitch
                label="Glance Screen Clock"
                checked={prefs?.glanceEnabled !== false}
                onChange={(val) => updatePrefs({ glanceEnabled: val })}
              />
            </div>
          </div>

          <div className="lumia-card">
            <div className="lumia-app-kicker">BATTERY SAVER &amp; STORAGE SENSE</div>
            <div style={{ marginTop: 8 }}>
              <LumiaToggleSwitch
                label="Battery Saver (Limits Motion)"
                checked={Boolean(prefs?.batterySaver)}
                onChange={(val) => updatePrefs({ batterySaver: val })}
              />
            </div>
            <div style={{ fontSize: 12, color: 'var(--lumia-text-muted)', marginTop: 8 }}>
              Battery: {batteryInfo ? `${batteryInfo.level}% (${batteryInfo.charging ? 'Charging' : 'On Battery'})` : 'Browser Battery API unavailable'}
            </div>
            <div style={{ fontSize: 12, color: 'var(--lumia-text-muted)', marginTop: 4 }}>
              Storage Sense: {fsCount} virtual FS items · {tiles.length} pinned tiles
            </div>
          </div>

          <div className="lumia-card">
            <div className="lumia-app-kicker">ABOUT DEVICE</div>
            <div style={{ fontSize: 13, marginTop: 6 }}>Nokia Lumia 920 · Portfolio Edition</div>
            <div style={{ fontSize: 12, color: 'var(--lumia-text-muted)', marginTop: 2 }}>
              OS: Windows Phone 8.1 Metro Shell · Developer: Rishi Biswas
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
              <button type="button" className="lumia-metro-btn" onClick={resetTiles}>
                Reset Start Tiles
              </button>
              <button
                type="button"
                className="lumia-metro-btn"
                onClick={() => {
                  resetPrefs();
                  resetTiles();
                }}
              >
                Reset Lumia Defaults
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

function resolveFsNode(fsTree, pathSegments) {
  let curr = { children: fsTree };
  for (const seg of pathSegments) {
    curr = curr?.children?.[seg];
    if (!curr) return null;
  }
  return curr;
}

function cloneFs(fsTree) {
  return JSON.parse(JSON.stringify(fsTree || {}));
}

export const MobileFileExplorerApp = ({ onOpenApp }) => {
  const fs = useFilesystemStore((s) => s.fs);
  const setFsTree = useFilesystemStore((s) => s.setFsTree);
  const openAssociatedFile = useFilesystemStore((s) => s.openAssociatedFile);

  const [path, setPath] = useState(['C:', 'Users', 'Rishi']);
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState('name'); // 'name' | 'type'
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'grid'
  const [selectedName, setSelectedName] = useState(null);
  const [clipboard, setClipboard] = useState(null); // { mode: 'copy'|'cut', name, node, fromPath }
  const [previewFile, setPreviewFile] = useState(null); // { name, node }
  const [infoFile, setInfoFile] = useState(null); // { name, node }
  const [modalMode, setModalMode] = useState(null); // 'newFolder' | 'newFile' | 'rename'
  const [modalValue, setModalValue] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const currentNode = resolveFsNode(fs, path);
  const entries = Object.entries(currentNode?.children || {}).map(([name, node]) => ({
    name,
    node,
    isDir: node?.type === 'dir',
  }));

  const filtered = entries
    .filter((entry) => {
      const q = query.trim().toLowerCase();
      return !q || entry.name.toLowerCase().includes(q);
    })
    .sort((a, b) => {
      if (a.isDir !== b.isDir) return a.isDir ? -1 : 1;
      if (sortBy === 'type') {
        const extA = a.name.split('.').pop() || '';
        const extB = b.name.split('.').pop() || '';
        return extA.localeCompare(extB) || a.name.localeCompare(b.name);
      }
      return a.name.localeCompare(b.name);
    });

  const navigateTo = (nextPath) => {
    setPath(nextPath);
    setSelectedName(null);
    setPreviewFile(null);
    setInfoFile(null);
    setStatusMsg('');
  };

  const handleOpenEntry = (entry) => {
    if (entry.isDir) {
      navigateTo([...path, entry.name]);
      return;
    }
    const targetApp = entry.node?.appTarget;
    if (targetApp && getMobileAppClassification(targetApp) !== 'desktopOnly' && onOpenApp) {
      openAssociatedFile?.(entry.name, entry.node);
      onOpenApp(targetApp);
      return;
    }
    setPreviewFile({ name: entry.name, node: entry.node });
    setInfoFile(null);
  };

  const handleCreateOrRename = (e) => {
    e.preventDefault();
    const clean = modalValue.trim();
    if (!clean) return;
    const nextTree = cloneFs(fs);
    const parent = resolveFsNode(nextTree, path);
    if (!parent || !parent.children) return;

    if (modalMode === 'newFolder') {
      if (parent.children[clean]) {
        setStatusMsg('A folder with that name already exists.');
        return;
      }
      parent.children[clean] = { type: 'dir', label: clean, children: {} };
      setFsTree(nextTree);
      setStatusMsg(`Created folder "${clean}".`);
    } else if (modalMode === 'newFile') {
      const fileName = clean.includes('.') ? clean : `${clean}.txt`;
      if (parent.children[fileName]) {
        setStatusMsg('A file with that name already exists.');
        return;
      }
      parent.children[fileName] = { type: 'file', content: '' };
      setFsTree(nextTree);
      setStatusMsg(`Created file "${fileName}".`);
    } else if (modalMode === 'rename' && selectedName && parent.children[selectedName]) {
      if (clean !== selectedName && parent.children[clean]) {
        setStatusMsg('Target name already exists.');
        return;
      }
      const existing = parent.children[selectedName];
      delete parent.children[selectedName];
      parent.children[clean] = existing;
      setFsTree(nextTree);
      setSelectedName(clean);
      setStatusMsg(`Renamed to "${clean}".`);
    }

    setModalMode(null);
    setModalValue('');
  };

  const handleDeleteSelected = () => {
    if (!selectedName) return;
    const nextTree = cloneFs(fs);
    const parent = resolveFsNode(nextTree, path);
    if (parent?.children?.[selectedName]) {
      delete parent.children[selectedName];
      setFsTree(nextTree);
      setStatusMsg(`Deleted "${selectedName}".`);
      setSelectedName(null);
    }
  };

  const handlePaste = () => {
    if (!clipboard) return;
    const nextTree = cloneFs(fs);
    const destParent = resolveFsNode(nextTree, path);
    if (!destParent?.children) return;

    let targetName = clipboard.name;
    if (destParent.children[targetName]) {
      targetName = `Copy_${targetName}`;
    }
    destParent.children[targetName] = cloneFs(clipboard.node);

    if (clipboard.mode === 'cut') {
      const srcParent = resolveFsNode(nextTree, clipboard.fromPath);
      if (srcParent?.children?.[clipboard.name]) {
        delete srcParent.children[clipboard.name];
      }
      setClipboard(null);
    }
    setFsTree(nextTree);
    setStatusMsg(`Pasted "${targetName}".`);
  };

  const selectedEntry = entries.find((e) => e.name === selectedName) || null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {/* Quick Places Bar */}
      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 2 }}>
        <button type="button" className="lumia-recent-chip" onClick={() => navigateTo(['C:'])}>
          Phone (C:)
        </button>
        <button type="button" className="lumia-recent-chip" onClick={() => navigateTo(['C:', 'Users', 'Rishi', 'Documents'])}>
          Documents
        </button>
        <button type="button" className="lumia-recent-chip" onClick={() => navigateTo(['C:', 'Users', 'Rishi', 'Desktop'])}>
          Desktop
        </button>
      </div>

      {/* Path & Up Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
          {path.length > 1 && (
            <button
              type="button"
              className="lumia-metro-btn"
              style={{ minHeight: 32, padding: '4px 10px' }}
              onClick={() => navigateTo(path.slice(0, -1))}
            >
              <ChevronLeft size={14} /> Up
            </button>
          )}
          <span style={{ fontSize: 12, color: 'var(--lumia-text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {path.join('\\')}
          </span>
        </div>

        <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
          <button
            type="button"
            className="lumia-metro-btn"
            style={{ minHeight: 32, padding: '4px 8px' }}
            onClick={() => setSortBy((s) => (s === 'name' ? 'type' : 'name'))}
            title={`Sort by ${sortBy === 'name' ? 'type' : 'name'}`}
          >
            {sortBy === 'name' ? 'A-Z' : 'Type'}
          </button>
          <button
            type="button"
            className="lumia-metro-btn"
            style={{ minHeight: 32, padding: '4px 8px' }}
            onClick={() => setViewMode((v) => (v === 'list' ? 'grid' : 'list'))}
            aria-label="Toggle view mode"
          >
            {viewMode === 'list' ? <LayoutGrid size={14} /> : <List size={14} />}
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="lumia-search-box">
        <Search size={15} />
        <input
          type="search"
          className="lumia-search-input"
          placeholder="Search this folder..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {/* Action Bar */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <button
          type="button"
          className="lumia-metro-btn"
          style={{ minHeight: 32, padding: '4px 10px', fontSize: 11 }}
          onClick={() => {
            setModalMode('newFolder');
            setModalValue('');
          }}
        >
          <FolderPlus size={13} /> Folder
        </button>
        <button
          type="button"
          className="lumia-metro-btn"
          style={{ minHeight: 32, padding: '4px 10px', fontSize: 11 }}
          onClick={() => {
            setModalMode('newFile');
            setModalValue('');
          }}
        >
          <FilePlus size={13} /> File
        </button>
        {clipboard && (
          <button
            type="button"
            className="lumia-metro-btn primary"
            style={{ minHeight: 32, padding: '4px 10px', fontSize: 11 }}
            onClick={handlePaste}
          >
            <ClipboardPaste size={13} /> Paste
          </button>
        )}
      </div>

      {/* Selected Item Contextual Bar */}
      {selectedEntry && (
        <div className="lumia-edit-banner" style={{ flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 500 }}>{selectedEntry.name}</span>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="lumia-tile-ctrl-btn"
              onClick={() => {
                setModalMode('rename');
                setModalValue(selectedEntry.name);
              }}
              title="Rename"
            >
              <Edit3 size={12} />
            </button>
            <button
              type="button"
              className="lumia-tile-ctrl-btn"
              onClick={() => {
                setClipboard({ mode: 'copy', name: selectedEntry.name, node: selectedEntry.node, fromPath: path });
                setStatusMsg(`Copied "${selectedEntry.name}".`);
              }}
              title="Copy"
            >
              <Copy size={12} />
            </button>
            <button
              type="button"
              className="lumia-tile-ctrl-btn"
              onClick={() => {
                setClipboard({ mode: 'cut', name: selectedEntry.name, node: selectedEntry.node, fromPath: path });
                setStatusMsg(`Cut "${selectedEntry.name}".`);
              }}
              title="Cut"
            >
              <Scissors size={12} />
            </button>
            <button
              type="button"
              className="lumia-tile-ctrl-btn"
              onClick={() => setInfoFile({ name: selectedEntry.name, node: selectedEntry.node })}
              title="Properties"
            >
              <Info size={12} />
            </button>
            <button
              type="button"
              className="lumia-tile-ctrl-btn danger"
              onClick={handleDeleteSelected}
              title="Delete"
            >
              <Trash2 size={12} />
            </button>
          </div>
        </div>
      )}

      {modalMode && (
        <form onSubmit={handleCreateOrRename} className="lumia-card" style={{ display: 'flex', gap: 8 }}>
          <input
            type="text"
            className="lumia-input"
            placeholder={
              modalMode === 'newFolder' ? 'Folder name...' : modalMode === 'newFile' ? 'File name (.txt)...' : 'New name...'
            }
            value={modalValue}
            onChange={(e) => setModalValue(e.target.value)}
            autoFocus
          />
          <button type="submit" className="lumia-metro-btn primary">OK</button>
          <button type="button" className="lumia-metro-btn" onClick={() => setModalMode(null)}>Cancel</button>
        </form>
      )}

      {statusMsg && (
        <div style={{ fontSize: 11, color: 'var(--lumia-accent)' }}>{statusMsg}</div>
      )}

      {infoFile && (
        <div className="lumia-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="lumia-app-kicker">PROPERTIES · {infoFile.name}</div>
            <button type="button" className="lumia-metro-btn" style={{ minHeight: 26, padding: '2px 8px', fontSize: 11 }} onClick={() => setInfoFile(null)}>
              Close
            </button>
          </div>
          {(() => {
            const meta = buildFileMetadata(infoFile.name, infoFile.node);
            return (
              <div style={{ fontSize: 12, marginTop: 6, color: 'var(--lumia-text-muted)' }}>
                <div>Type: {meta.typeLabel}</div>
                <div>Size: {formatFileSize(meta.sizeBytes)}</div>
                <div>Modified: {meta.modifiedAt}</div>
              </div>
            );
          })()}
        </div>
      )}

      {previewFile && (
        <div className="lumia-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="lumia-app-kicker">{previewFile.name}</div>
            <button type="button" className="lumia-metro-btn" style={{ minHeight: 26, padding: '2px 8px', fontSize: 11 }} onClick={() => setPreviewFile(null)}>
              Close
            </button>
          </div>
          <pre style={{ margin: '8px 0 0', fontSize: 12, whiteSpace: 'pre-wrap', fontFamily: 'Consolas, monospace', maxHeight: 240, overflowY: 'auto' }}>
            {previewFile.node?.content || 'No text preview available.'}
          </pre>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="lumia-card">Folder is empty.</div>
      ) : viewMode === 'grid' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
          {filtered.map((entry) => {
            const isSelected = selectedName === entry.name;
            return (
              <button
                key={entry.name}
                type="button"
                className="lumia-card"
                onClick={() => (isSelected ? handleOpenEntry(entry) : setSelectedName(entry.name))}
                style={{
                  marginBottom: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  gap: 6,
                  textAlign: 'left',
                  color: 'inherit',
                  cursor: 'pointer',
                  backgroundColor: isSelected ? 'var(--lumia-surface-alt)' : undefined,
                }}
              >
                {entry.isDir ? <Folder size={22} color="var(--lumia-accent)" /> : <FileText size={22} />}
                <div style={{ fontSize: 13, fontWeight: 500, wordBreak: 'break-word' }}>{entry.name}</div>
              </button>
            );
          })}
        </div>
      ) : (
        filtered.map((entry) => {
          const isSelected = selectedName === entry.name;
          return (
            <div
              key={entry.name}
              className="lumia-card"
              style={{
                marginBottom: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                backgroundColor: isSelected ? 'var(--lumia-surface-alt)' : undefined,
              }}
            >
              <button
                type="button"
                onClick={() => handleOpenEntry(entry)}
                style={{
                  flex: 1,
                  minWidth: 0,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  background: 'transparent',
                  border: 'none',
                  textAlign: 'left',
                  cursor: 'pointer',
                  color: 'inherit',
                  padding: 0,
                }}
              >
                {entry.isDir ? <Folder size={20} color="var(--lumia-accent)" /> : <FileText size={20} />}
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {entry.name}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--lumia-text-muted)' }}>
                    {entry.isDir ? 'Folder' : formatFileSize((entry.node?.content || '').length)}
                  </div>
                </div>
              </button>
              <button
                type="button"
                className="lumia-metro-btn"
                style={{ minHeight: 30, padding: '2px 8px', fontSize: 11 }}
                onClick={() => setSelectedName(isSelected ? null : entry.name)}
              >
                {isSelected ? 'Selected' : 'Select'}
              </button>
            </div>
          );
        })
      )}
    </div>
  );
};

const QUICK_TERMINAL_CMDS = ['help', 'about', 'skills', 'projects', 'experience', 'contact', 'github', 'clear'];

export const MobileTerminalApp = ({ onOpenApp }) => {
  const [history, setHistory] = useState([
    'Portfolio OS Terminal [Mobile Edition]',
    'Simulated portfolio shell. Type "help" for available commands.',
  ]);
  const [cmdHistory, setCmdHistory] = useState([]);
  const [histCursor, setHistCursor] = useState(-1);
  const [cmd, setCmd] = useState('');
  const outputEndRef = useRef(null);

  useEffect(() => {
    outputEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [history]);

  const runCommand = (raw) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    setCmdHistory((prev) => [trimmed, ...prev.slice(0, 29)]);
    setHistCursor(-1);

    const output = executeTerminalCommand(trimmed, {
      openWindow: (appId) => onOpenApp?.(appId),
      clearHistory: () => setHistory([]),
    });
    if (trimmed.toLowerCase() === 'clear' || trimmed.toLowerCase() === 'cls') {
      setHistory([]);
    } else {
      const lines = Array.isArray(output) ? output : [String(output || '')];
      setHistory((prev) => [...prev, `C:\\PORTFOLIO> ${trimmed}`, ...lines]);
    }
    setCmd('');
  };

  const handleRun = (e) => {
    e.preventDefault();
    runCommand(cmd);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowUp' && cmdHistory.length > 0) {
      e.preventDefault();
      const next = Math.min(cmdHistory.length - 1, histCursor + 1);
      setHistCursor(next);
      setCmd(cmdHistory[next]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histCursor <= 0) {
        setHistCursor(-1);
        setCmd('');
      } else {
        const next = histCursor - 1;
        setHistCursor(next);
        setCmd(cmdHistory[next]);
      }
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingBottom: 'env(safe-area-inset-bottom, 8px)' }}>
      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 2 }}>
        {QUICK_TERMINAL_CMDS.map((qCmd) => (
          <button
            key={qCmd}
            type="button"
            className="lumia-recent-chip"
            onClick={() => runCommand(qCmd)}
          >
            {qCmd}
          </button>
        ))}
      </div>

      <div
        className="lumia-card"
        style={{
          fontFamily: 'Consolas, "Courier New", monospace',
          fontSize: 13,
          lineHeight: 1.5,
          whiteSpace: 'pre-wrap',
          minHeight: 240,
          maxHeight: '52vh',
          overflowY: 'auto',
          marginBottom: 0,
        }}
        role="log"
        aria-live="polite"
      >
        {history.map((line, i) => (
          <div key={i}>{typeof line === 'string' ? line : line?.text || ''}</div>
        ))}
        <div ref={outputEndRef} />
      </div>

      <form onSubmit={handleRun} style={{ display: 'flex', gap: 8 }}>
        <input
          type="text"
          className="lumia-input"
          placeholder="Type command (help, skills, open resume...)"
          value={cmd}
          onChange={(e) => setCmd(e.target.value)}
          onKeyDown={handleKeyDown}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          aria-label="Terminal command input"
        />
        <button type="submit" className="lumia-metro-btn primary" style={{ minWidth: 68 }}>
          Run
        </button>
      </form>
    </div>
  );
};

export const MobileSearchOsApp = ({ onOpenApp }) => {
  const [query, setQuery] = useState('');
  const apps = getMobileRegistryApps();
  const q = query.trim().toLowerCase();

  const matchingApps = q
    ? apps.filter(
        (a) =>
          (a.desktopLabel || a.title).toLowerCase().includes(q) ||
          (a.category || '').toLowerCase().includes(q)
      )
    : apps.slice(0, 8);

  const matchingProjects = q
    ? [...portfolioData.projects, ...portfolioData.additionalProjects].filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          (p.desc || '').toLowerCase().includes(q) ||
          (p.stack || []).some((s) => s.toLowerCase().includes(q))
      )
    : [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="lumia-search-box">
        <Search size={16} />
        <input
          type="search"
          className="lumia-search-input"
          placeholder="Search apps, projects, skills..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="lumia-app-kicker">APPLICATIONS ({matchingApps.length})</div>
      {matchingApps.map((app) => (
        <button
          key={app.id}
          type="button"
          className="lumia-card"
          style={{ textAlign: 'left', color: 'inherit', cursor: 'pointer', marginBottom: 0 }}
          onClick={() => onOpenApp(app.id)}
        >
          <div style={{ fontSize: 15, fontWeight: 500 }}>
            {app.desktopLabel || app.title}
          </div>
          <div style={{ fontSize: 12, color: 'var(--lumia-text-muted)' }}>
            {app.title} · {app.category}
          </div>
        </button>
      ))}

      {matchingProjects.length > 0 && (
        <>
          <div className="lumia-app-kicker">PROJECTS ({matchingProjects.length})</div>
          {matchingProjects.map((p) => (
            <button
              key={p.id}
              type="button"
              className="lumia-card"
              style={{ textAlign: 'left', color: 'inherit', cursor: 'pointer', marginBottom: 0 }}
              onClick={() => onOpenApp('projectShowcase')}
            >
              <div style={{ fontSize: 15, fontWeight: 500 }}>{p.title}</div>
              <div style={{ fontSize: 12, color: 'var(--lumia-text-muted)' }}>{p.desc}</div>
            </button>
          ))}
        </>
      )}
    </div>
  );
};

export const MobileCalculatorApp = () => {
  const [display, setDisplay] = useState('0');
  const [acc, setAcc] = useState(null);
  const [op, setOp] = useState(null);
  const [fresh, setFresh] = useState(true);

  const pressDigit = (d) => {
    if (fresh) {
      setDisplay(d === '.' ? '0.' : d);
      setFresh(false);
    } else {
      if (d === '.' && display.includes('.')) return;
      setDisplay(display === '0' && d !== '.' ? d : display + d);
    }
  };

  const compute = (a, b, operator) => {
    switch (operator) {
      case '+':
        return a + b;
      case '-':
        return a - b;
      case '×':
        return a * b;
      case '÷':
        return b === 0 ? NaN : a / b;
      default:
        return b;
    }
  };

  const pressOp = (nextOp) => {
    const val = parseFloat(display);
    if (acc !== null && op && !fresh) {
      const res = compute(acc, val, op);
      setDisplay(Number.isNaN(res) ? 'Error' : String(res));
      setAcc(Number.isNaN(res) ? null : res);
    } else {
      setAcc(val);
    }
    setOp(nextOp);
    setFresh(true);
  };

  const pressEq = () => {
    if (acc === null || !op) return;
    const res = compute(acc, parseFloat(display), op);
    setDisplay(Number.isNaN(res) ? 'Error' : String(res));
    setAcc(null);
    setOp(null);
    setFresh(true);
  };

  const clearAll = () => {
    setDisplay('0');
    setAcc(null);
    setOp(null);
    setFresh(true);
  };

  const keys = [
    ['C', '±', '÷', '×'],
    ['7', '8', '9', '-'],
    ['4', '5', '6', '+'],
    ['1', '2', '3', '='],
    ['0', '.', '⌫'],
  ];

  const handleKey = (k) => {
    if (k === 'C') return clearAll();
    if (k === '±') return setDisplay(String(-parseFloat(display || '0')));
    if (k === '⌫') return setDisplay(display.length > 1 ? display.slice(0, -1) : '0');
    if (k === '=') return pressEq();
    if (['+', '-', '×', '÷'].includes(k)) return pressOp(k);
    return pressDigit(k);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div className="lumia-card" style={{ textAlign: 'right', padding: '16px 14px' }}>
        <div style={{ fontSize: 12, color: 'var(--lumia-text-muted)', minHeight: 16 }}>
          {acc !== null && op ? `${acc} ${op}` : ''}
        </div>
        <div style={{ fontSize: 36, fontWeight: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {display}
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
        {keys.flat().map((k) => (
          <button
            key={k}
            type="button"
            className={`lumia-metro-btn ${k === '=' ? 'primary' : ''}`}
            style={{
              minHeight: 52,
              fontSize: 18,
              gridColumn: k === '0' ? 'span 2' : 'span 1',
            }}
            onClick={() => handleKey(k)}
          >
            {k}
          </button>
        ))}
      </div>
    </div>
  );
};

export const MobileAboutShellApp = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
    <div className="lumia-card">
      <div className="lumia-app-kicker">NOKIA LUMIA · WINDOWS PHONE 8 UI</div>
      <h3 style={{ margin: '4px 0 6px', fontSize: 18, fontWeight: 400 }}>
        Retro Portfolio Operating System
      </h3>
      <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5, color: 'var(--lumia-text-muted)' }}>
        Dual-environment portfolio OS featuring a Windows 98 desktop shell and a Nokia Lumia / Windows Phone 8 Metro mobile experience powered by shared CV data, virtual filesystem, and synchronized settings.
      </p>
    </div>
    <div className="lumia-card">
      <div className="lumia-app-kicker">GESTURES & CONTROLS</div>
      <ul style={{ margin: '6px 0 0 18px', padding: 0, fontSize: 13, lineHeight: 1.5 }}>
        <li>Swipe left or right to switch between Start, Apps, Portfolio, and About pivots.</li>
        <li>Long-press any Start tile to resize, rearrange, or unpin it.</li>
        <li>Tap any letter header in Apps to jump alphabetically.</li>
      </ul>
    </div>
  </div>
);

const MobileWeatherGlyph = ({ kind, size = 36 }) => {
  switch (kind) {
    case 'sun':
      return <Sun size={size} color="#fbbf24" />;
    case 'moon':
      return <Moon size={size} color="#fbbf24" />;
    case 'rain':
      return <CloudRain size={size} color="#38bdf8" />;
    case 'snow':
      return <CloudSnow size={size} color="#bae6fd" />;
    case 'storm':
      return <CloudLightning size={size} color="#facc15" />;
    case 'fog':
      return <CloudFog size={size} color="#94a3b8" />;
    default:
      return <Cloud size={size} color="#94a3b8" />;
  }
};

export const MobileWeatherApp = () => {
  const [coords, setCoords] = useState(DEFAULT_WEATHER_COORDS);
  const [weather, setWeather] = useState(() => readCachedWeather());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const watchIdRef = useRef(null);

  const loadWeather = useCallback(
    async (target = coords, force = false) => {
      setLoading(true);
      setError(null);
      try {
        const next = await fetchLiveWeather(target, force);
        setWeather(next);
      } catch {
        setError('Unable to fetch live weather. Check network connection.');
      } finally {
        setLoading(false);
      }
    },
    [coords]
  );

  useEffect(() => {
    loadWeather(coords, false);
    const interval = setInterval(() => {
      loadWeather(coords, true);
    }, 60 * 1000);
    return () => clearInterval(interval);
  }, [coords, loadWeather]);

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, []);

  const handleGps = async () => {
    setLoading(true);
    setError(null);
    try {
      const next = await getExactGpsCoords();
      setCoords(next);
      await loadWeather(next, true);

      if (typeof navigator !== 'undefined' && navigator.geolocation) {
        if (watchIdRef.current !== null) {
          navigator.geolocation.clearWatch(watchIdRef.current);
        }
        watchIdRef.current = navigator.geolocation.watchPosition(
          (pos) => {
            const lat = Number(pos.coords.latitude.toFixed(4));
            const lon = Number(pos.coords.longitude.toFixed(4));
            setCoords((prev) => {
              if (Math.abs(prev.lat - lat) < 0.0005 && Math.abs(prev.lon - lon) < 0.0005) {
                return prev;
              }
              resolveLocationName(lat, lon).then((label) => {
                const updated = { lat, lon, label };
                setCoords(updated);
                loadWeather(updated, true);
              });
              return prev;
            });
          },
          () => {
            // Keep last known coordinates if watch fails transiently
          },
          { enableHighAccuracy: true, maximumAge: 15000, timeout: 10000 }
        );
      }
    } catch (err) {
      setLoading(false);
      setError(
        err?.message === 'Geolocation unsupported'
          ? 'Geolocation is not supported in this browser.'
          : 'Location permission denied.'
      );
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        <button type="button" className="lumia-metro-btn primary" onClick={handleGps} disabled={loading}>
          <MapPin size={14} /> {loading ? 'Locating...' : 'Use My Location'}
        </button>
        <span style={{ fontSize: 12, color: 'var(--lumia-text-muted)' }}>
          {loading ? 'Updating...' : '● Live'}
        </span>
      </div>

      {error && (
        <div className="lumia-card" style={{ borderLeftColor: '#e51400', fontSize: 13 }}>
          {error}
        </div>
      )}

      {weather && (
        <>
          <div className="lumia-card" style={{ display: 'flex', alignItems: 'center', gap: 16, padding: 16 }}>
            <MobileWeatherGlyph kind={weather.kind} size={46} />
            <div>
              <div className="lumia-app-kicker">{weather.labelLocation}</div>
              <div style={{ fontSize: 38, fontWeight: 200, lineHeight: 1.05 }}>{weather.temp}°C</div>
              <div style={{ fontSize: 14, color: 'var(--lumia-text-muted)' }}>
                {weather.condition}
                {weather.feelsLike !== null ? ` · Feels like ${weather.feelsLike}°C` : ''}
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div className="lumia-card" style={{ marginBottom: 0 }}>
              <div className="lumia-app-kicker">WIND</div>
              <div style={{ fontSize: 18, fontWeight: 300, marginTop: 4 }}>
                {weather.wind !== null ? `${weather.wind} km/h` : '—'}
              </div>
            </div>
            <div className="lumia-card" style={{ marginBottom: 0 }}>
              <div className="lumia-app-kicker">HUMIDITY</div>
              <div style={{ fontSize: 18, fontWeight: 300, marginTop: 4 }}>
                {weather.humidity !== null ? `${weather.humidity}%` : '—'}
              </div>
            </div>
          </div>

          {Array.isArray(weather.daily) && weather.daily.length > 0 && (
            <div className="lumia-card">
              <div className="lumia-app-kicker" style={{ marginBottom: 8 }}>FORECAST</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {weather.daily.map((day) => (
                  <div
                    key={day.date}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 13 }}
                  >
                    <span>
                      {new Date(day.date + 'T00:00:00').toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--lumia-text-muted)' }}>
                      <MobileWeatherGlyph kind={day.kind} size={15} />
                      {day.label}
                    </span>
                    <span>
                      <strong>{day.max}°</strong> / {day.min}°
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
