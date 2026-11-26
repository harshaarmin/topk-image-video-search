import React from 'react';
import { Download, X } from '../ui/icons';
import { useTheme } from '../../context/ThemeContext';

interface FloatingSelectionToolbarProps {
  selectedCount: number;
  onClearSelection: () => void;
  onDownload: () => void;
  downloadLabel?: string;
  downloadTitle?: string;
  actionsSlot?: React.ReactNode;
  containerRef?: React.RefObject<HTMLDivElement | null>;
}

/** Shared floating bottom selection toolbar for Image & Video libraries. */
export const FloatingSelectionToolbar: React.FC<FloatingSelectionToolbarProps> = ({
  selectedCount,
  onClearSelection,
  onDownload,
  downloadLabel = 'Download ZIP',
  downloadTitle = 'Download selected items as ZIP archive',
  actionsSlot,
  containerRef
}) => {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  if (selectedCount === 0) return null;

  return (
    <div
      ref={containerRef}
      className={`hidden md:flex sticky bottom-6 mx-auto w-fit z-40 items-center gap-2 sm:gap-2.5 px-3 sm:px-3.5 py-2 rounded-2xl border text-xs animate-slide-up max-w-full backdrop-blur-md transition-all ${
        isLight
          ? 'bg-white/95 border-[#e2e4ea] text-[#121316] shadow-[0_16px_40px_rgba(0,0,0,0.12)]'
          : 'bg-[#14151e]/95 border-[#2b2e3e] shadow-[0_10px_35px_rgba(0,0,0,0.6)]'
      }`}
    >
      <div className={`flex items-center gap-2 pr-2.5 sm:pr-3 border-r ${
        isLight ? 'border-[#e2e4ea]' : 'border-[#262836]'
      }`}>
        <span className="font-mono font-bold text-white px-2 py-0.5 bg-[#ff5500] rounded-md text-[11px] whitespace-nowrap shadow-xs">
          {selectedCount} SELECTED
        </span>
        <button
          type="button"
          onClick={onClearSelection}
          className={`text-[11px] sm:text-[12px] hover:underline cursor-pointer hidden sm:inline ${
            isLight ? 'text-[#717688] hover:text-[#121316]' : 'text-[#717688] hover:text-white'
          }`}
        >
          Clear
        </button>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onDownload}
          className={`h-[36px] min-h-[36px] max-h-[36px] flex items-center gap-1.5 px-3.5 rounded-xl font-semibold text-[12px] cursor-pointer shadow-xs active:scale-95 transition-all shrink-0 ${
            isLight
              ? 'bg-[#121316] text-white hover:bg-black'
              : 'bg-white text-black hover:bg-neutral-200'
          }`}
          title={downloadTitle}
        >
          <Download className="w-3.5 h-3.5" />
          <span>{downloadLabel}</span>
        </button>

        {actionsSlot}

        <button
          type="button"
          onClick={onClearSelection}
          className={`p-1.5 rounded-lg transition-colors cursor-pointer ml-0.5 sm:ml-1 ${
            isLight
              ? 'text-[#717688] hover:text-[#121316] hover:bg-[#f5f3ef]'
              : 'text-[#717688] hover:text-white hover:bg-[#20222e]'
          }`}
          title="Clear selection"
          aria-label="Clear selection"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
