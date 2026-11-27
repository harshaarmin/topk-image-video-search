import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Folder, Heart, Home, Download, FolderPlus, Link as LinkIcon, Copy } from '../ui/icons';
import { useLibrary } from '../../context/LibraryContext';
import { useVideoLibrary } from '../../context/VideoLibraryContext';
import { useToast } from '../../context/ToastContext';
import { useTheme } from '../../context/ThemeContext';

export const MobileBottomNav: React.FC = () => {
  const location = useLocation();
  const isVideoRoute = location.pathname.startsWith('/video-library');
  const { theme } = useTheme();
  const isLight = theme === 'light';

  // Image Library Context
  const {
    selectedAssetIds,
    clearSelection: clearImageSelection,
    downloadSelectedZip: downloadImageZip,
    copySelectedIdentifiers: copyImageIdentifiers,
    collections,
    addSelectedToCollection,
    favouriteAssets
  } = useLibrary();

  // Video Library Context
  const {
    selectedVideoIds,
    clearVideoSelection,
    downloadSelectedVideosZip,
    copySelectedVideoLinks
  } = useVideoLibrary();

  const { showToast } = useToast();

  const isVideo = isVideoRoute;
  const selectedCount = isVideo ? selectedVideoIds.length : selectedAssetIds.length;
  const isSingle = selectedCount === 1;

  const handleClearSelection = () => {
    if (isVideo) {
      clearVideoSelection();
    } else {
      clearImageSelection();
    }
  };

  const handleDownload = async () => {
    if (isVideo) {
      showToast(`Downloading ${selectedVideoIds.length} video(s)...`, 'info');
      await downloadSelectedVideosZip();
      showToast(`ZIP archive downloaded`, 'success');
    } else {
      showToast(`Downloading ${selectedAssetIds.length} asset(s)...`, 'info');
      await downloadImageZip();
      showToast(`ZIP archive downloaded`, 'success');
    }
  };

  const handleCopyOrLink = async () => {
    if (isSingle) {
      // Single selection -> Copy ID
      const singleId = isVideo ? selectedVideoIds[0] : selectedAssetIds[0];
      if (singleId) {
        await navigator.clipboard.writeText(singleId);
        showToast(`Copied ID: ${singleId}`, 'success');
      }
    } else {
      // Multiple selection -> Copy Link
      if (isVideo) {
        await copySelectedVideoLinks();
        showToast(`Copied link for ${selectedVideoIds.length} videos`, 'success');
      } else {
        await copyImageIdentifiers();
        showToast(`Copied link for ${selectedAssetIds.length} assets`, 'success');
      }
    }
  };

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40">
      {/* Sticky Contextual Selection Action Bar */}
      {selectedCount > 0 && (
        <div className={`mx-3 mb-2 px-4 py-2.5 rounded-2xl border shadow-2xl flex items-center justify-between animate-slide-up text-xs transition-colors ${
          isLight
            ? 'bg-white/95 border-[#e2e4ea] text-[#121316]'
            : 'bg-[#121212] border-[#262626] text-white'
        }`}>
          <div className="flex items-center gap-2">
            <span className={`font-semibold ${isLight ? 'text-[#121316]' : 'text-white'}`}>{selectedCount} selected</span>
            <button
              type="button"
              onClick={handleClearSelection}
              className={`underline text-[11px] cursor-pointer ${
                isLight ? 'text-[#717688] hover:text-[#121316]' : 'text-[#71717a] hover:text-white'
              }`}
            >
              Clear
            </button>
          </div>

          <div className={`flex items-center gap-3 ${isLight ? 'text-[#525866]' : 'text-[#a1a1aa]'}`}>
            <button
              type="button"
              onClick={handleDownload}
              className={`p-1 cursor-pointer transition-colors ${
                isLight ? 'hover:text-[#121316]' : 'hover:text-white'
              }`}
              title="Download selected"
              aria-label="Download selected"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (!isVideo && collections[0]) {
                  addSelectedToCollection(collections[0].id);
                  showToast(`Added to "${collections[0].name}"`, 'success');
                } else {
                  showToast('Added to collection', 'success');
                }
              }}
              className={`p-1 cursor-pointer transition-colors ${
                isLight ? 'hover:text-[#121316]' : 'hover:text-white'
              }`}
              title="Add to collection"
              aria-label="Add to collection"
            >
              <FolderPlus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleCopyOrLink}
              className={`p-1 cursor-pointer transition-colors ${
                isLight ? 'hover:text-[#121316]' : 'hover:text-white'
              }`}
              title={isSingle ? 'Copy ID' : 'Copy share link'}
              aria-label={isSingle ? 'Copy ID' : 'Copy share link'}
            >
              {isSingle ? (
                <Copy className="w-4 h-4" />
              ) : (
                <LinkIcon className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      )}

      {/* Fixed Bottom Navigation Tabs: Home, Collections, Favorites (Heart) */}
      <nav className={`mobile-bottom-nav h-16 backdrop-blur-md border-t px-6 flex items-center justify-around pb-safe transition-colors ${
        isLight
          ? 'bg-white/95 border-[#e8e5df]'
          : 'bg-black/95 border-[#1a1a1a]'
      }`}>
        <NavLink
          to={isVideoRoute ? '/video-library' : '/library'}
          className={({ isActive }) => {
            const isHomeActive = isActive || location.pathname === '/' || location.pathname.startsWith('/library') || location.pathname.startsWith('/video-library') || location.pathname.startsWith('/asset/');
            return `flex flex-col items-center gap-1 text-[12px] font-medium transition-colors ${
              isHomeActive ? 'text-[#ff5500]' : 'text-[#717688]'
            }`;
          }}
        >
          <Home className="w-5 h-5" />
          <span>Home</span>
        </NavLink>

        <NavLink
          to="/collections"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 text-[12px] font-medium transition-colors ${
              isActive ? 'text-[#ff5500]' : 'text-[#717688]'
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
              isActive ? 'text-[#ff5500]' : 'text-[#717688]'
            }`
          }
        >
          <Heart className={`w-5 h-5 ${favouriteAssets.length > 0 ? 'text-red-500 fill-current' : ''}`} />
          <span>Favorites</span>
          {favouriteAssets.length > 0 && (
            <span className="absolute -top-1 right-2 w-2 h-2 rounded-full bg-red-500" />
          )}
        </NavLink>
      </nav>
    </div>
  );
};
