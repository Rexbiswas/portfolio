import { useSettingsStore } from './settingsStore';

/**
 * Synthesizes original Windows 98-inspired system sounds using Web Audio API.
 * Never plays if muted, scheme is 'silent', or the specific event is disabled.
 */
export const playSystemSound = (eventName) => {
  try {
    const sounds = useSettingsStore.getState().settings.sounds;
    if (!sounds || sounds.muted || sounds.scheme === 'silent') return;
    if (eventName && sounds.events && sounds.events[eventName] === false) return;

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const vol = Math.max(0.01, Math.min(1, sounds.volume ?? 0.6)) * 0.12;
    const now = ctx.currentTime;

    const playTone = (freq, startOffset, duration, type = 'sine') => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(vol, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    switch (eventName) {
      case 'startup':
        playTone(440, 0, 0.18, 'triangle');
        playTone(554.37, 0.12, 0.2, 'triangle');
        playTone(659.25, 0.24, 0.25, 'triangle');
        playTone(880, 0.38, 0.35, 'sine');
        break;
      case 'shutdown':
        playTone(880, 0, 0.16, 'sine');
        playTone(659.25, 0.14, 0.18, 'sine');
        playTone(440, 0.28, 0.3, 'triangle');
        break;
      case 'error':
        playTone(220, 0, 0.16, 'sawtooth');
        playTone(196, 0.1, 0.2, 'sawtooth');
        break;
      case 'warning':
        playTone(440, 0, 0.1, 'triangle');
        playTone(554.37, 0.08, 0.16, 'triangle');
        break;
      case 'recycleEmpty':
        playTone(392, 0, 0.08, 'triangle');
        playTone(523.25, 0.06, 0.12, 'sine');
        break;
      case 'windowOpen':
      case 'appLaunch':
        playTone(587.33, 0, 0.08, 'sine');
        playTone(783.99, 0.05, 0.1, 'sine');
        break;
      case 'windowClose':
        playTone(659.25, 0, 0.06, 'sine');
        playTone(440, 0.05, 0.08, 'sine');
        break;
      case 'menuOpen':
      case 'menuClose':
        playTone(700, 0, 0.04, 'sine');
        break;
      default:
        playTone(523.25, 0, 0.12, 'sine');
        break;
    }
  } catch {
    // Ignore audio context errors when autoplay is restricted
  }
};
