import React from 'react';
import { NavLink } from 'react-router-dom';
import { Image as ImageIcon, Folder, Heart, Zap, Settings, Download, FolderPlus, Link as LinkIcon, X } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';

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

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40">
      {/* Sticky Contextual Selection Action Bar */}
      {selectedAssetIds.length > 0 && (
        <div className="mx-3 mb-2 px-4 py-2.5 rounded-xl bg-[#181922] border border-[#2c2f3d] shadow-2xl flex items-center justify-between animate-slide-up text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-white">{selectedAssetIds.length} selected</span>
            <button
              onClick={clearSelection}
              className="text-[#8e929e] hover:text-white underline text-[11px]"
            >
              Clear
            </button>
          </div>

          <div className="flex items-center gap-3 text-[#d0d3de]">
            <button
              onClick={downloadSelectedZip}
              className="p-1 hover:text-white"
              title="Download selected"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                if (collections[0]) addSelectedToCollection(collections[0].id);
              }}
              className="p-1 hover:text-white"
              title="Add to collection"
            >
              <FolderPlus className="w-4 h-4" />
            </button>
            <button
              onClick={copySelectedIdentifiers}
              className="p-1 hover:text-white"
              title="Copy IDs"
            >
              <LinkIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Fixed Bottom Navigation Tabs */}
      <nav className="h-14 bg-[#0a0b0d]/95 backdrop-blur-md border-t border-[#1a1b22] px-6 flex items-center justify-between pb-safe">
        <NavLink
          to="/library"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 text-[10px] font-medium transition-colors ${
              isActive ? 'text-white' : 'text-[#6c707f]'
            }`
          }
        >
          <ImageIcon className="w-4 h-4" />
          <span>Library</span>
        </NavLink>

        <NavLink
          to="/collections"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 text-[10px] font-medium transition-colors ${
              isActive ? 'text-white' : 'text-[#6c707f]'
            }`
          }
        >
          <Folder className="w-4 h-4" />
          <span>Collections</span>
        </NavLink>

        <NavLink
          to="/favorites"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 text-[10px] font-medium transition-colors relative ${
              isActive ? 'text-white' : 'text-[#6c707f]'
            }`
          }
        >
          <Heart className={`w-4 h-4 ${favouriteAssets.length > 0 ? 'text-red-500 fill-current' : ''}`} />
          <span>Favorites</span>
          {favouriteAssets.length > 0 && (
            <span className="absolute -top-1 right-2 w-2 h-2 rounded-full bg-red-500" />
          )}
        </NavLink>

        <NavLink
          to="/activity"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 text-[10px] font-medium transition-colors ${
              isActive ? 'text-white' : 'text-[#6c707f]'
            }`
          }
        >
          <Zap className="w-4 h-4" />
          <span>Activity</span>
        </NavLink>

        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 text-[10px] font-medium transition-colors ${
              isActive ? 'text-white' : 'text-[#6c707f]'
            }`
          }
        >
          <Settings className="w-4 h-4" />
          <span>Settings</span>
        </NavLink>
      </nav>
    </div>
  );
};
