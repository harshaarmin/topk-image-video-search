import React, { useState, useRef, useEffect } from 'react';
import { Download, FolderPlus, MoreHorizontal, ChevronDown, Link as LinkIcon } from '../ui/icons';
import { useLibrary } from '../../context/LibraryContext';
import { useToast } from '../../context/ToastContext';
import { useTheme } from '../../context/ThemeContext';
import { FloatingSelectionToolbar } from '../shared/FloatingSelectionToolbar';

export const SelectionToolbar: React.FC = () => {
  const {
    selectedAssetIds,
    clearSelection,
    downloadSelectedZip,
    collections,
    addSelectedToCollection,
    exportSelectedCSV,
    copySelectedIdentifiers
  } = useLibrary();
  const { showToast } = useToast();
  const { theme } = useTheme();
  const isLight = theme === 'light';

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

  const handleDownloadZip = async () => {
    showToast(`Preparing ZIP archive for ${selectedAssetIds.length} assets...`, 'info');
    await downloadSelectedZip();
    showToast('ZIP archive downloaded successfully', 'success');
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

  const actionsSlot = (
    <>
      <div className="relative">
        <button
          type="button"
          onClick={() => {
            setIsCollectionMenuOpen(prev => !prev);
            setIsMoreMenuOpen(false);
          }}
          className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border text-[11px] sm:text-[12px] cursor-pointer hover:border-[#ff5500]/50 transition-colors shrink-0 shadow-xs ${
            isLight
              ? 'bg-white border-[#e2e4ea] text-[#525866] hover:text-[#121316]'
              : 'bg-[#181818] border-[#2a2a2a] text-[#9ea3b8] hover:text-white'
          }`}
        >
          <FolderPlus className="w-3.5 h-3.5 text-[#ff5500]" />
          <span className="hidden sm:inline">Add to Collection</span>
          <ChevronDown className={`w-3 h-3 ${isLight ? 'text-[#64748b]' : 'text-[#717688]'}`} />
        </button>

        {isCollectionMenuOpen && (
          <div className={`absolute right-0 bottom-full mb-2 w-52 border rounded-xl shadow-2xl py-1 z-50 animate-fade-in ${
            isLight
              ? 'bg-white border-[#e2e4ea] divide-y divide-[#f5f3ef] shadow-[0_12px_36px_rgba(0,0,0,0.12)]'
              : 'bg-[#0c0c0c] border-[#262626]'
          }`}>
            <div className="px-3 py-1 text-[10px] uppercase font-semibold text-[#717688] tracking-wider">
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
                className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between cursor-pointer transition-colors ${
                  isLight
                    ? 'text-[#525866] hover:text-[#121316] hover:bg-[#f5f3ef]'
                    : 'text-[#9ea3b8] hover:text-white hover:bg-[#141414]'
                }`}
              >
                <span>{col.name}</span>
                <span className="text-[10px] text-[#717688] font-mono">{col.assetIds?.length || 0}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="relative">
        <button
          type="button"
          onClick={() => {
            setIsMoreMenuOpen(prev => !prev);
            setIsCollectionMenuOpen(false);
          }}
          className={`p-1.5 sm:p-2 rounded-xl border cursor-pointer hover:border-[#ff5500]/50 transition-colors shrink-0 shadow-xs ${
            isLight
              ? 'bg-white border-[#e2e4ea] text-[#525866] hover:text-[#121316]'
              : 'bg-[#181818] border-[#2a2a2a] text-[#9ea3b8] hover:text-white'
          }`}
          title="More actions"
        >
          <MoreHorizontal className="w-4 h-4" />
        </button>

        {isMoreMenuOpen && (
          <div className={`absolute right-0 bottom-full mb-2 w-48 border rounded-xl shadow-2xl py-1 z-50 animate-fade-in ${
            isLight
              ? 'bg-white border-[#e2e4ea] shadow-[0_12px_36px_rgba(0,0,0,0.12)] divide-y divide-[#f5f3ef]'
              : 'bg-[#0c0c0c] border-[#262626]'
          }`}>
            <button
              type="button"
              onClick={handleExportCSV}
              className={`w-full flex items-center gap-2 px-3 py-2 text-xs cursor-pointer transition-colors ${
                isLight
                  ? 'text-[#525866] hover:text-[#121316] hover:bg-[#f5f3ef]'
                  : 'text-[#9ea3b8] hover:text-white hover:bg-[#141414]'
              }`}
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Metadata (CSV)</span>
            </button>
            <button
              type="button"
              onClick={handleCopyIds}
              className={`w-full flex items-center gap-2 px-3 py-2 text-xs cursor-pointer transition-colors ${
                isLight
                  ? 'text-[#525866] hover:text-[#121316] hover:bg-[#f5f3ef]'
                  : 'text-[#9ea3b8] hover:text-white hover:bg-[#141414]'
              }`}
            >
              <LinkIcon className="w-3.5 h-3.5" />
              <span>Copy Asset Identifiers</span>
            </button>
          </div>
        )}
      </div>
    </>
  );

  return (
    <FloatingSelectionToolbar
      selectedCount={selectedAssetIds.length}
      onClearSelection={clearSelection}
      onDownload={handleDownloadZip}
      downloadLabel="Download ZIP"
      downloadTitle="Download selected assets as ZIP archive"
      actionsSlot={actionsSlot}
      containerRef={menuRef}
    />
  );
};
