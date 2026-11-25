import { useState, useEffect, useRef, useCallback } from 'react';

const AI_PANEL_WIDTH_KEY = 'topk_ai_panel_width';
const DEFAULT_PANEL_WIDTH = 360;
const MIN_PANEL_WIDTH = 320;
const MAX_PANEL_WIDTH = 720;
const WIDTH_EVENT = 'topk:ai-panel-width-change';

function clampWidth(val: number): number {
  const viewportMax =
    typeof window !== 'undefined'
      ? Math.max(MIN_PANEL_WIDTH, Math.min(MAX_PANEL_WIDTH, Math.round(window.innerWidth * 0.55)))
      : MAX_PANEL_WIDTH;
  return Math.min(viewportMax, Math.max(MIN_PANEL_WIDTH, Math.round(val)));
}

function readStoredWidth(): number {
  try {
    const saved = localStorage.getItem(AI_PANEL_WIDTH_KEY);
    if (saved) {
      const parsed = parseInt(saved, 10);
      if (!Number.isNaN(parsed)) {
        return clampWidth(parsed);
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return DEFAULT_PANEL_WIDTH;
}

export function useAiPanelWidth() {
  const [panelWidth, setPanelWidth] = useState<number>(() => readStoredWidth());
  const [isResizing, setIsResizing] = useState(false);
  const isDraggingRef = useRef(false);

  // Keep every mounted AI panel / drawer wrapper synchronized on the exact same width
  useEffect(() => {
    const onWidthEvent = (e: Event) => {
      const next = (e as CustomEvent<number>).detail;
      if (typeof next === 'number' && !Number.isNaN(next)) {
        setPanelWidth(clampWidth(next));
      }
    };
    window.addEventListener(WIDTH_EVENT, onWidthEvent);
    return () => window.removeEventListener(WIDTH_EVENT, onWidthEvent);
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDraggingRef.current) return;
      const rawWidth = window.innerWidth - e.clientX;
      const clamped = clampWidth(rawWidth);
      setPanelWidth(clamped);
      try {
        localStorage.setItem(AI_PANEL_WIDTH_KEY, String(clamped));
      } catch {
        // Ignore storage write errors
      }
      window.dispatchEvent(new CustomEvent<number>(WIDTH_EVENT, { detail: clamped }));
    };

    const handleMouseUp = () => {
      if (isDraggingRef.current) {
        isDraggingRef.current = false;
        setIsResizing(false);
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      }
    };

    if (isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing]);

  const startResizing = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    isDraggingRef.current = true;
    setIsResizing(true);
    document.body.style.cursor = 'ew-resize';
    document.body.style.userSelect = 'none';
  }, []);

  return { panelWidth, isResizing, startResizing };
}
