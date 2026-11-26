import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from '../components/ui/icons';
import { useTheme } from './ThemeContext';

export type ToastType = 'success' | 'error' | 'info';

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
  durationMs?: number;
}

interface ToastContextType {
  toasts: Toast[];
  showToast: (message: string, type?: ToastType, durationMs?: number) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const showToast = useCallback((message: string, type: ToastType = 'success', durationMs = 3200) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
    const newToast: Toast = { id, message, type, durationMs };
    setToasts(prev => [...prev.slice(-3), newToast]); // Keep at most 4 toasts visible

    setTimeout(() => {
      removeToast(id);
    }, durationMs);
  }, [removeToast]);

  return (
    <ToastContext.Provider value={{ toasts, showToast, removeToast }}>
      {children}
      {/* Toast Notification Container */}
      <div
        className="fixed bottom-5 left-5 z-50 flex flex-col gap-2 pointer-events-none max-w-sm w-full"
        aria-live="polite"
        role="region"
      >
        {toasts.map(toast => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border shadow-xl text-[12px] font-medium animate-slide-up transition-all ${
              toast.type === 'success'
                ? isLight
                  ? 'bg-white/95 border-emerald-500/40 text-emerald-800 shadow-[0_4px_24px_rgba(16,185,129,0.12)]'
                  : 'bg-[#12141a]/95 border-emerald-500/30 text-emerald-300 shadow-[0_4px_24px_rgba(16,185,129,0.15)]'
                : toast.type === 'error'
                ? isLight
                  ? 'bg-white/95 border-red-500/40 text-red-800 shadow-[0_4px_24px_rgba(239,68,68,0.12)]'
                  : 'bg-[#181113]/95 border-red-500/30 text-red-300 shadow-[0_4px_24px_rgba(239,68,68,0.15)]'
                : isLight
                ? 'bg-white/95 border-[#e2e4ea] text-[#121316] shadow-[0_4px_24px_rgba(0,0,0,0.08)]'
                : 'bg-[#14151e]/95 border-[#2c3042] text-[#9ea3b8] shadow-[0_4px_24px_rgba(0,0,0,0.5)]'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
              {toast.type === 'error' && <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />}
              {toast.type === 'info' && <Info className="w-4 h-4 text-[#ff5500] shrink-0" />}
              <span className="truncate">{toast.message}</span>
            </div>
            <button type="button"
              onClick={() => removeToast(toast.id)}
              className={`p-1 rounded-md transition-colors cursor-pointer shrink-0 ${
                isLight ? 'text-[#717688] hover:text-[#121316]' : 'text-[#717688] hover:text-white'
              }`}
              title="Dismiss"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
