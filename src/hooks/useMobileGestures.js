import { useRef, useCallback } from 'react';

/**
 * Horizontal swipe gesture hook that respects vertical scrolling.
 * Triggers onSwipeLeft / onSwipeRight only when horizontal delta exceeds
 * vertical delta and passes the threshold.
 */
export function useHorizontalSwipe({ onSwipeLeft, onSwipeRight, threshold = 48, disabled = false }) {
  const startRef = useRef(null);

  const onTouchStart = useCallback(
    (e) => {
      if (disabled) return;
      const touch = e.touches?.[0];
      if (!touch) return;
      startRef.current = { x: touch.clientX, y: touch.clientY, time: Date.now() };
    },
    [disabled]
  );

  const onTouchEnd = useCallback(
    (e) => {
      if (disabled || !startRef.current) return;
      const touch = e.changedTouches?.[0];
      if (!touch) return;
      const dx = touch.clientX - startRef.current.x;
      const dy = touch.clientY - startRef.current.y;
      const dt = Date.now() - startRef.current.time;
      startRef.current = null;

      // Require clear horizontal intent (dx > 1.25 * |dy|) and within 650ms
      if (Math.abs(dx) >= threshold && Math.abs(dx) > Math.abs(dy) * 1.25 && dt < 650) {
        if (dx < 0) {
          onSwipeLeft?.();
        } else {
          onSwipeRight?.();
        }
      }
    },
    [disabled, onSwipeLeft, onSwipeRight, threshold]
  );

  return { onTouchStart, onTouchEnd };
}

/**
 * Long-press gesture hook for Windows Phone tile editing mode.
 */
export function useLongPress(onLongPress, { delay = 500 } = {}) {
  const timerRef = useRef(null);
  const triggeredRef = useRef(false);
  const startPosRef = useRef(null);

  const clear = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const onPointerDown = useCallback(
    (e) => {
      if (e.button && e.button !== 0) return;
      triggeredRef.current = false;
      startPosRef.current = { x: e.clientX, y: e.clientY };
      clear();
      timerRef.current = setTimeout(() => {
        triggeredRef.current = true;
        onLongPress?.(e);
      }, delay);
    },
    [onLongPress, delay, clear]
  );

  const onPointerMove = useCallback(
    (e) => {
      if (!startPosRef.current || !timerRef.current) return;
      const dx = e.clientX - startPosRef.current.x;
      const dy = e.clientY - startPosRef.current.y;
      if (Math.hypot(dx, dy) > 10) {
        clear();
      }
    },
    [clear]
  );

  const onPointerUp = useCallback(() => {
    clear();
  }, [clear]);

  const onPointerCancel = useCallback(() => {
    clear();
  }, [clear]);

  return {
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
    },
    wasTriggered: () => triggeredRef.current,
    resetTriggered: () => {
      triggeredRef.current = false;
    },
  };
}
