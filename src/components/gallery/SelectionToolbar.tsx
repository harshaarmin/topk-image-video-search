import React, { useState, useRef, useEffect } from 'react';
import { Download, FolderPlus, MoreHorizontal, X, ChevronDown, Check, Link as LinkIcon } from '../ui/icons';
import { useLibrary } from '../../context/LibraryContext';
import { useToast } from '../../context/ToastContext';

export const SelectionToolbar: React.FC = () => {
  const {
    selectedAssetIds,
    clearSelection,
    downloadSelectedZip,
    collections,
    addSelectedToCollection,
    exportSelectedCSV,
    copySelectedIdentifiers,
  } = useLibrary();
  const { showToast } = useToast();

  const [isCollectionMenuOpen, setIsCollectionMenuOpen] = useState(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsCollectionMenuOpen(false);
        setIsMoreMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (selectedAssetIds.length === 0) return null;

  const handleDownloadZip = async () => {
    showToast(`Preparing ZIP archive for ${selectedAssetIds.length} assets...`, 'info');
    await downloadSelectedZip();
    showToast(`ZIP archive downloaded successfully`, 'success');
  };

  const handleExportCSV = () => {
    exportSelectedCSV();
    showToast(`Exported metadata for ${selectedAssetIds.length} assets`, 'success');
    setIsMoreMenuOpen(false);
  };

  const handleCopyIds = async () => {
    await copySelectedIdentifiers();
    showToast(`Copied ${selectedAssetIds.length} asset ID(s) to clipboard`, 'success');
    setIsMoreMenuOpen(false);
  };

  return (
    <div
      ref={menuRef}
      className="fixed bottom-6 md:bottom-6 bottom-20 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2.5 sm:gap-3 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-2xl bg-[#14151e]/95 backdrop-blur-md border border-[#2b2e3e] shadow-[0_10px_35px_rgba(0,0,0,0.6)] text-xs animate-slide-up max-w-[95vw]"
    >
      <div className="flex items-center gap-2 pr-2.5 sm:pr-3 border-r border-[#262836]">
        <span className="font-mono font-bold text-white px-2 py-0.5 bg-[#ff5500] rounded-md text-[11px]">
          {selectedAssetIds.length} SELECTED
        </span>
        <button
          type="button"
          onClick={clearSelection}
          className="text-[#8e93a4] hover:text-white text-[11px] sm:text-[12px] hover:underline cursor-pointer hidden sm:inline"
        >
          Clear
        </button>
      </div>

      <div className="flex items-center gap-2">
        {/* Download ZIP */}
        <button
          type="button"
          onClick={handleDownloadZip}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white text-black font-semibold text-[11px] sm:text-[12px] hover:bg-neutral-200 cursor-pointer shadow-xs active:scale-95 transition-all shrink-0"
          title="Download selected assets as ZIP archive"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Download ZIP</span>
        </button>

        {/* Add to Collection Popover */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setIsCollectionMenuOpen(!isCollectionMenuOpen);
              setIsMoreMenuOpen(false);
            }}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#1d1f2a] border border-[#2d3040] text-[#d0d3de] hover:text-white text-[11px] sm:text-[12px] cursor-pointer hover:border-[#ff5500]/50 transition-colors shrink-0"
          >
            <FolderPlus className="w-3.5 h-3.5 text-[#ff8a24]" />
            <span className="hidden sm:inline">Add to Collection</span>
            <ChevronDown className="w-3 h-3 text-[#727686]" />
          </button>

          {isCollectionMenuOpen && (
            <div className="absolute right-0 bottom-full mb-2 w-52 bg-[#12131b] border border-[#292c3d] rounded-xl shadow-2xl py-1 z-50 animate-fade-in">
              <div className="px-3 py-1 text-[10px] uppercase font-semibold text-[#666a7b] tracking-wider">
                Select Collection
              </div>
              {collections.map(col => (
                <button
                  type="button"
                  key={col.id}
                  onClick={async () => {
                    await addSelectedToCollection(col.id);
                    showToast(`Added ${selectedAssetIds.length} asset(s) to "${col.name}"`, 'success');
                    setIsCollectionMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-1.5 text-xs text-[#cfd3e2] hover:text-white hover:bg-[#1a1c27] flex items-center justify-between cursor-pointer"
                >
                  <span>{col.name}</span>
                  <span className="text-[10px] text-[#6b7082] font-mono">{col.assetIds?.length || 0}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* More Actions Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setIsMoreMenuOpen(!isMoreMenuOpen);
              setIsCollectionMenuOpen(false);
            }}
            className="p-1.5 sm:p-2 rounded-xl bg-[#1d1f2a] border border-[#2d3040] text-[#d0d3de] hover:text-white cursor-pointer hover:border-[#ff5500]/50 transition-colors shrink-0"
            title="More actions"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {isMoreMenuOpen && (
            <div className="absolute right-0 bottom-full mb-2 w-48 bg-[#12131b] border border-[#292c3d] rounded-xl shadow-2xl py-1 z-50 animate-fade-in">
              <button
                type="button"
                onClick={handleExportCSV}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[#cfd3e2] hover:text-white hover:bg-[#1a1c27] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Metadata (CSV)</span>
              </button>
              <button
                type="button"
                onClick={handleCopyIds}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[#cfd3e2] hover:text-white hover:bg-[#1a1c27] cursor-pointer"
              >
                <LinkIcon className="w-3.5 h-3.5" />
                <span>Copy Asset Identifiers</span>
              </button>
            </div>
          )}
        </div>

        {/* Close / Deselect */}
        <button
          type="button"
          onClick={clearSelection}
          className="p-1.5 text-[#727685] hover:text-white rounded-lg hover:bg-[#20222e] transition-colors cursor-pointer ml-0.5 sm:ml-1"
          title="Clear selection"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
