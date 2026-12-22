import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Mic, MicOff, Volume2, VolumeX } from 'lucide-react';
import { portfolioData } from '../../data/portfolioData';
import { useStore, notify } from '../../store';
import { Win98Icon } from '../../components/os/Win98Icon';
import { streamOsAiMessage, getOsAiSuggestedActions } from '../../services/osAiClient';
import { useVoiceInput } from '../../hooks/useVoiceInput';
import { useJarvisVoice } from '../../hooks/useJarvisVoice';

const STORAGE_KEY = 'portfolio_os_ai_history_v1';

const WELCOME_TEXT = `Persona AI Shell initialized for ${portfolioData.profile.name}. Ask about skills, projects, experience, education, contact, or general development topics.`;

const INITIAL_MESSAGES = [
  {
    id: 'msg-welcome',
    role: 'assistant',
    text: WELCOME_TEXT,
    ts: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  },
];

export const OsAiShell = () => {
  const { openWindow } = useStore();
  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : null;
      if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_MESSAGES;
      return parsed.map((m) =>
        m?.id === 'msg-welcome' ? { ...m, text: WELCOME_TEXT } : m
      );
    } catch {
      return INITIAL_MESSAGES;
    }
  });
  const [input, setInput] = useState('');
  const [search, setSearch] = useState('');
  const [showConfig, setShowConfig] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [statusNote, setStatusNote] = useState('');
  const abortControllerRef = useRef(null);
  const activeReqIdRef = useRef(0);
  const submitMessageRef = useRef(null);

  const { voiceEnabled, toggleVoice, speak, stopSpeaking } = useJarvisVoice({ enabledByDefault: true });

  const { isSupported: voiceSupported, isListening, stopListening, toggleListening } = useVoiceInput({
    onTranscript: (text, isFinal) => {
      setInput(text);
      if (isFinal) {
        submitMessageRef.current?.(text);
      }
    },
    onError: (msg) => {
      setStatusNote(msg);
      notify({ type: 'warning', title: 'Persona AI Microphone', message: msg });
    },
  });

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      abortControllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // Ignore storage error
    }
  }, [messages]);

  const visibleMessages = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return messages;
    return messages.filter((m) => m.text.toLowerCase().includes(q));
  }, [messages, search]);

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

    const ts = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: trimmed, ts };
    const assistantId = `a-${Date.now() + 1}`;
    const assistantMsg = { id: assistantId, role: 'assistant', text: '', ts, streaming: true };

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

  const handleClear = () => {
    stopListening();
    stopSpeaking();
    activeReqIdRef.current += 1;
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsStreaming(false);
    setStatusNote('');
    setInput('');
    setSearch('');
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage error
    }
    setMessages([
      {
        id: 'msg-welcome',
        role: 'assistant',
        text: WELCOME_TEXT,
        ts: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
    notify({ type: 'info', title: 'Persona AI', message: 'Conversation cleared.' });
  };

  const handleExport = () => {
    const text = messages.map((m) => `[${m.ts}] ${m.role.toUpperCase()}: ${m.text}`).join('\n\n');
    navigator.clipboard?.writeText(text).catch(() => {});
    notify({ type: 'success', title: 'Persona AI', message: 'Conversation exported to clipboard.' });
  };

  const menuHandlersRef = useRef({});
  menuHandlersRef.current = { handleClear, handleExport, toggleVoice, setShowConfig };

  useEffect(() => {
    const onMenuCmd = (e) => {
      if (e.detail?.appId !== 'orianAI') return;
      const cmd = e.detail.cmd;
      if (cmd === 'ai:clear') menuHandlersRef.current.handleClear?.();
      else if (cmd === 'ai:export') menuHandlersRef.current.handleExport?.();
      else if (cmd === 'ai:toggleVoice') menuHandlersRef.current.toggleVoice?.();
      else if (cmd === 'ai:toggleConfig') menuHandlersRef.current.setShowConfig?.((p) => !p);
    };
    window.addEventListener('portfolio_app_menu_cmd', onMenuCmd);
    return () => window.removeEventListener('portfolio_app_menu_cmd', onMenuCmd);
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '8px', gap: '6px', background: 'var(--win-bg, #d4d0c8)', fontSize: '11px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
        <Win98Icon name="os-ai" size={20} />
        <strong style={{ color: '#0a246a' }}>Persona AI</strong>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search conversation..."
          className="win-border-inset"
          style={{ flex: 1, minWidth: '120px', padding: '2px 6px', background: '#fff', color: '#000' }}
        />
        <button type="button" className="win-border-outset" style={{ padding: '2px 8px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 3 }} onClick={toggleVoice}>
          {voiceEnabled ? <Volume2 size={11} /> : <VolumeX size={11} />}
          <span>{voiceEnabled ? 'Voice ON' : 'Voice OFF'}</span>
        </button>
        <button type="button" className="win-border-outset" style={{ padding: '2px 8px', cursor: 'pointer' }} onClick={() => setShowConfig((p) => !p)}>
          {showConfig ? 'Hide Config' : 'AI Config'}
        </button>
        <button type="button" className="win-border-outset" style={{ padding: '2px 8px', cursor: 'pointer' }} onClick={handleExport}>
          Export
        </button>
        <button type="button" className="win-border-outset" style={{ padding: '2px 8px', cursor: 'pointer' }} onClick={handleClear}>
          Clear
        </button>
      </div>

      {showConfig && (
        <div className="win-border-inset" style={{ background: '#ece9d8', padding: '8px', fontSize: '10px' }}>
          <strong>Persona AI Configuration:</strong> Live SSE LLM Streaming with automatic Local CV Fallback active.
          <div style={{ display: 'flex', gap: '6px', marginTop: '4px' }}>
            <button type="button" className="win-border-outset" style={{ padding: '2px 6px', cursor: 'pointer' }} onClick={() => openWindow('projectShowcase')}>Open Projects</button>
            <button type="button" className="win-border-outset" style={{ padding: '2px 6px', cursor: 'pointer' }} onClick={() => openWindow('resume')}>Open Resume.exe</button>
            <button type="button" className="win-border-outset" style={{ padding: '2px 6px', cursor: 'pointer' }} onClick={() => openWindow('contact')}>Open Contact.exe</button>
          </div>
        </div>
      )}

      <div className="win-border-inset" style={{ flex: 1, background: '#fff', color: '#000', overflowY: 'auto', padding: '8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {visibleMessages.map((m) => (
          <div
            key={m.id}
            style={{
              padding: '6px 8px',
              background: m.role === 'user' ? '#eef4fc' : '#f4f3ee',
              border: '1px solid #d4d0c8',
              userSelect: 'text',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: '#444', marginBottom: '2px' }}>
              <strong>{m.role === 'user' ? 'You' : 'Persona AI'}</strong>
              <span>
                {m.ts}{' '}
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(m.text).catch(() => {});
                    notify({ type: 'info', title: 'Persona AI', message: 'Response copied.' });
                  }}
                  style={{ border: 'none', background: 'transparent', color: '#0a246a', cursor: 'pointer', fontSize: '10px', textDecoration: 'underline' }}
                >
                  Copy
                </button>
              </span>
            </div>
            <div style={{ whiteSpace: 'pre-wrap' }}>
              {m.text || (m.streaming ? 'Streaming...' : '')}
            </div>
            {Array.isArray(m.actions) && m.actions.length > 0 && (
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '6px' }}>
                {m.actions.map((act) => (
                  <button
                    key={act.appId}
                    type="button"
                    className="win-border-outset"
                    style={{ padding: '2px 7px', fontSize: '10px', cursor: 'pointer' }}
                    onClick={() => openWindow(act.appId)}
                  >
                    {act.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {statusNote && (
        <div style={{ fontSize: '10px', color: '#444' }}>{statusNote}</div>
      )}

      <form onSubmit={handleSend} style={{ display: 'flex', gap: '6px' }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={isListening ? 'Listening... speak now' : 'Ask Persona AI about skills, projects, experience, education, or contact...'}
          className="win-border-inset"
          style={{ flex: 1, padding: '4px 6px', background: '#fff', color: '#000' }}
        />
        <button
          type="button"
          onClick={toggleListening}
          disabled={isStreaming}
          className="win-border-outset"
          title={voiceSupported ? (isListening ? 'Stop microphone' : 'Voice input') : 'Microphone unsupported in this browser'}
          aria-label={isListening ? 'Stop microphone' : 'Start microphone'}
          style={{
            padding: '4px 8px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            cursor: isStreaming ? 'not-allowed' : 'pointer',
            background: isListening ? '#ffd6d6' : undefined,
            color: isListening ? '#900' : '#000',
            opacity: voiceSupported ? 1 : 0.6,
          }}
        >
          {isListening ? <MicOff size={13} /> : <Mic size={13} />}
          <span>{isListening ? 'Stop' : 'Mic'}</span>
        </button>
        <button
          type="submit"
          disabled={isStreaming}
          className="win-border-outset"
          style={{ padding: '4px 12px', fontWeight: 'bold', cursor: isStreaming ? 'not-allowed' : 'pointer', opacity: isStreaming ? 0.6 : 1 }}
        >
          {isStreaming ? 'Streaming...' : 'Send'}
        </button>
      </form>
    </div>
  );
};
