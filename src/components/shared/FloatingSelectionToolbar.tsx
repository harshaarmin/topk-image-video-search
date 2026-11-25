import React from 'react';
import { Download, X } from '../ui/icons';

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
  if (selectedCount === 0) return null;

  return (
    <div
      ref={containerRef}
      className="hidden md:flex sticky bottom-6 mx-auto w-fit z-40 items-center gap-2 sm:gap-2.5 px-3 sm:px-3.5 py-2 rounded-2xl bg-[#14151e]/95 backdrop-blur-md border border-[#2b2e3e] shadow-[0_10px_35px_rgba(0,0,0,0.6)] text-xs animate-slide-up max-w-full"
    >
      <div className="flex items-center gap-2 pr-2.5 sm:pr-3 border-r border-[#262836]">
        <span className="font-mono font-bold text-white px-2 py-0.5 bg-[#ff5500] rounded-md text-[11px] whitespace-nowrap">
          {selectedCount} SELECTED
        </span>
        <button
          type="button"
          onClick={onClearSelection}
          className="text-[#717688] hover:text-white text-[11px] sm:text-[12px] hover:underline cursor-pointer hidden sm:inline"
        >
          Clear
        </button>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onDownload}
          className="h-[36px] min-h-[36px] max-h-[36px] flex items-center gap-1.5 px-3.5 rounded-xl bg-white text-black font-semibold text-[12px] hover:bg-neutral-200 cursor-pointer shadow-xs active:scale-95 transition-all shrink-0"
          title={downloadTitle}
        >
          <Download className="w-3.5 h-3.5" />
          <span>{downloadLabel}</span>
        </button>

        {actionsSlot}

        <button
          type="button"
          onClick={onClearSelection}
          className="p-1.5 text-[#717688] hover:text-white rounded-lg hover:bg-[#20222e] transition-colors cursor-pointer ml-0.5 sm:ml-1"
          title="Clear selection"
          aria-label="Clear selection"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
