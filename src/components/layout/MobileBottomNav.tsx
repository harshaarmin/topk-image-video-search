import React from 'react';
import { NavLink } from 'react-router-dom';
import { Image as ImageIcon, Film, Folder, Heart, Settings, Download, FolderPlus, Link as LinkIcon } from '../ui/icons';
import { useLibrary } from '../../context/LibraryContext';
import { useToast } from '../../context/ToastContext';

export const MobileBottomNav: React.FC = () => {
  const {
    selectedAssetIds,
    clearSelection,
    downloadSelectedZip,
    copySelectedIdentifiers,
    collections,
    addSelectedToCollection,
    favouriteAssets
  } = useLibrary();

  const { showToast } = useToast();

  const handleDownloadZip = async () => {
    showToast(`Downloading ${selectedAssetIds.length} assets...`, 'info');
    await downloadSelectedZip();
    showToast(`ZIP archive downloaded`, 'success');
  };

  const handleCopyIds = async () => {
    await copySelectedIdentifiers();
    showToast(`Copied ${selectedAssetIds.length} asset ID(s)`, 'success');
  };

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40">
      {/* Sticky Contextual Selection Action Bar */}
      {selectedAssetIds.length > 0 && (
        <div className="mx-3 mb-2 px-4 py-2.5 rounded-2xl bg-[#141520] border border-[#2b2f42] shadow-2xl flex items-center justify-between animate-slide-up text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-white">{selectedAssetIds.length} selected</span>
            <button type="button"
              onClick={clearSelection}
              className="text-[#8e929e] hover:text-white underline text-[11px]"
            >
              Clear
            </button>
          </div>

          <div className="flex items-center gap-3 text-[#d0d3de]">
            <button type="button"
              onClick={handleDownloadZip}
              className="p-1 hover:text-white cursor-pointer"
              title="Download selected"
            >
              <Download className="w-4 h-4" />
            </button>
            <button type="button"
              onClick={() => {
                if (collections[0]) {
                  addSelectedToCollection(collections[0].id);
                  showToast(`Added to "${collections[0].name}"`, 'success');
                }
              }}
              className="p-1 hover:text-white cursor-pointer"
              title="Add to collection"
            >
              <FolderPlus className="w-4 h-4" />
            </button>
            <button type="button"
              onClick={handleCopyIds}
              className="p-1 hover:text-white cursor-pointer"
              title="Copy IDs"
            >
              <LinkIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Fixed Bottom Navigation Tabs */}
      <nav className="mobile-bottom-nav h-16 bg-[#090a0f]/95 backdrop-blur-md border-t border-[#181923] px-4 flex items-center justify-between pb-safe">
        <NavLink
          to="/library"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 text-[12px] font-medium transition-colors ${
              isActive ? 'text-[#ff5500]' : 'text-[#6c707f]'
            }`
          }
        >
          <ImageIcon className="w-5 h-5" />
          <span>Images</span>
        </NavLink>

        <NavLink
          to="/video-library"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 text-[12px] font-medium transition-colors ${
              isActive ? 'text-[#ff5500]' : 'text-[#6c707f]'
            }`
          }
        >
          <Film className="w-5 h-5" />
          <span>Videos</span>
        </NavLink>

        <NavLink
          to="/collections"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 text-[12px] font-medium transition-colors ${
              isActive ? 'text-[#ff5500]' : 'text-[#6c707f]'
            }`
          }
        >
          <Folder className="w-5 h-5" />
          <span>Collections</span>
        </NavLink>

        <NavLink
          to="/favorites"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 text-[12px] font-medium transition-colors relative ${
              isActive ? 'text-[#ff5500]' : 'text-[#6c707f]'
            }`
          }
        >
          <Heart className={`w-5 h-5 ${favouriteAssets.length > 0 ? 'text-red-500 fill-current' : ''}`} />
          <span>Favorites</span>
          {favouriteAssets.length > 0 && (
            <span className="absolute -top-1 right-2 w-2 h-2 rounded-full bg-red-500" />
          )}
        </NavLink>

        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 text-[12px] font-medium transition-colors ${
              isActive ? 'text-[#ff5500]' : 'text-[#6c707f]'
            }`
          }
        >
          <Settings className="w-5 h-5" />
          <span>Settings</span>
        </NavLink>
      </nav>
    </div>
  );
};
