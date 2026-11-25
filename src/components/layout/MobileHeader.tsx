import React, { useState, useRef, useEffect } from 'react';
import {
  ChevronDown,
  Upload,
  Search,
  SlidersHorizontal,
  ArrowRight,
  X,
  Image as ImageIcon,
  Film,
  Check
} from '../ui/icons';
import { useLibrary } from '../../context/LibraryContext';
import { useVideoLibrary } from '../../context/VideoLibraryContext';
import { Link, useLocation } from 'react-router-dom';

interface MobileHeaderProps {
  onOpenFilters: () => void;
}

export const MobileHeader: React.FC<MobileHeaderProps> = ({ onOpenFilters }) => {
  const location = useLocation();
  const isVideoRoute = location.pathname.startsWith('/video-library');

  // Image Library Context
  const {
    searchQuery: imageQuery,
    setSearchQuery: setImageQuery,
    executeTraditionalSearch,
    activeFilterChips,
    setIsUploadModalOpen
  } = useLibrary();

  // Video Library Context
  const {
    searchQuery: videoQuery,
    setSearchQuery: setVideoQuery,
    executeVideoSearch,
    activeFilters: videoFilters
  } = useVideoLibrary();

  const [isMediaDropdownOpen, setIsMediaDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsMediaDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentQuery = isVideoRoute ? videoQuery : imageQuery;
  const setCurrentQuery = isVideoRoute ? setVideoQuery : setImageQuery;

  const videoFilterCount =
    (videoFilters.category ? 1 : 0) +
    (videoFilters.duration ? 1 : 0) +
    (videoFilters.resolution ? 1 : 0);
  const filterCount = isVideoRoute ? videoFilterCount : activeFilterChips.length;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isVideoRoute) {
      executeVideoSearch(videoQuery);
    } else {
      executeTraditionalSearch(imageQuery);
    }
  };

  const handleClearSearch = () => {
    setCurrentQuery('');
    if (isVideoRoute) {
      executeVideoSearch('');
    } else {
      executeTraditionalSearch('');
    }
  };

  return (
    <header className="site-mobile-header md:hidden flex flex-col bg-[#0b0c0e]/95 border-b border-[#181920] shrink-0 sticky top-0 z-50 shadow-md backdrop-blur-xl">
      {/* Top Bar: TopK Logo + Video/Image Dropdown Switcher + Upload Button */}
      <div className="flex items-center justify-between px-4 py-3">
        {/* TopK Brand + Top Dropdown Media Switcher */}
        <div className="flex items-center gap-2.5">
          <Link to="/library" className="flex items-center gap-1.5" title="TopK Home">
            <img
              src="/branding/topk-logo.png"
              alt="TopK"
              className="w-5 h-5 object-contain"
            />
            <span className="font-bold text-sm tracking-tight text-white">TopK</span>
          </Link>

          {/* Top Dropdown Button to Switch Between Image and Video */}
          <div className="relative" ref={dropdownRef}>
            <button type="button"
              onClick={() => setIsMediaDropdownOpen(!isMediaDropdownOpen)}
              className="w-[114px] justify-between flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#14151b] border border-[#242634] hover:border-[#FF8A24]/60 text-white font-medium text-[12px] transition-all cursor-pointer shadow-xs active:scale-95 shrink-0 whitespace-nowrap"
              title="Switch Media Library"
            >
              <span className="flex items-center gap-1.5">
                {isVideoRoute ? (
                  <Film className="w-3 h-3 text-[#FF8A24] shrink-0" />
                ) : (
                  <ImageIcon className="w-3 h-3 text-[#FF8A24] shrink-0" />
                )}
                <span className="font-semibold tracking-tight">
                  {isVideoRoute ? 'Videos' : 'Images'}
                </span>
              </span>
              <ChevronDown
                className={`w-3 h-3 text-[#7e8292] shrink-0 transition-transform duration-200 ${
                  isMediaDropdownOpen ? 'rotate-180 text-white' : ''
                }`}
              />
            </button>

            {isMediaDropdownOpen && (
              <div className="absolute left-0 mt-1.5 w-44 bg-[#121319] border border-[#262836] rounded-xl shadow-2xl py-1.5 z-[100] animate-fade-in text-[12px]">
                <div className="px-3 py-1 text-[10px] uppercase font-semibold text-[#666a7a] tracking-wider">
                  Select Library
                </div>
                <Link
                  to="/library"
                  onClick={() => setIsMediaDropdownOpen(false)}
                  className={`w-full flex items-center justify-between px-3 py-2 text-left transition-colors ${
                    !isVideoRoute
                      ? 'bg-[#1c1d26] text-white font-medium'
                      : 'text-[#9da1b0] hover:bg-[#1a1b24] hover:text-white'
                  }`}
                  title="Switch to TopK Image Library"
                >
                  <div className="flex items-center gap-2">
                    <ImageIcon className={`w-3.5 h-3.5 ${!isVideoRoute ? 'text-[#FF8A24]' : 'text-white'}`} />
                    <span>Images</span>
                  </div>
                  {!isVideoRoute && <Check className="w-3.5 h-3.5 text-[#FF8A24]" />}
                </Link>
                <Link
                  to="/video-library"
                  onClick={() => setIsMediaDropdownOpen(false)}
                  className={`w-full flex items-center justify-between px-3 py-2 text-left transition-colors ${
                    isVideoRoute
                      ? 'bg-[#1c1d26] text-white font-medium'
                      : 'text-[#9da1b0] hover:bg-[#1a1b24] hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Film className={`w-3.5 h-3.5 ${isVideoRoute ? 'text-[#FF8A24]' : 'text-white'}`} />
                    <span>Videos</span>
                  </div>
                  {isVideoRoute && <Check className="w-3.5 h-3.5 text-[#FF8A24]" />}
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Right Action: Permanent Upload Button (never goes away in scroll) */}
        <button type="button"
          onClick={() => setIsUploadModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-black font-semibold text-[12px] shadow-xs active:scale-95 transition-all cursor-pointer hover:bg-neutral-200"
          title="Upload Video Assets"
        >
          <Upload className="w-3 h-3" />
          <span>Upload</span>
        </button>
      </div>

      {/* Fixed Sticky Section Below Top Bar: Search Bar + Filter Icon with Count Badge (Active for Video and Image!) */}
      <div className="px-4 pb-3 flex items-center gap-2">
        {/* Mobile Search Form */}
        <form onSubmit={handleSearchSubmit} className="flex-1 relative">
          <div className="relative flex items-center w-full bg-[#14151a] border border-[#242632] hover:border-[#383b4b] focus-within:border-[#4d5166] rounded-xl px-3 py-1.5 transition-all">
            <Search className="w-3.5 h-3.5 text-[#727685] shrink-0 mr-2" />
            <input
              type="text"
              value={currentQuery}
              onChange={e => setCurrentQuery(e.target.value)}
              placeholder="Search by filename, tag or asset ID..."
              className="w-full bg-transparent text-[12px] text-white placeholder-[#5a5e6d] focus:outline-none pr-16"
            />

            <div className="absolute right-1.5 flex items-center gap-1">
              {currentQuery && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="p-1 text-[#727685] hover:text-white rounded-md cursor-pointer"
                  title="Clear search"
                >
                  <X className="w-3 h-3" />
                </button>
              )}

              <button
                type="button"
                className="p-1 text-[#727685] hover:text-white rounded-md cursor-pointer"
                title={isVideoRoute ? 'Scene search' : 'Visual search'}
              >
                {isVideoRoute ? (
                  <Film className="w-3.5 h-3.5 text-[#8a8e9d]" />
                ) : (
                  <ImageIcon className="w-3.5 h-3.5 text-[#8a8e9d]" />
                )}
              </button>

              <button
                type="submit"
                className="w-8 h-8 rounded-xl bg-white text-black hover:bg-neutral-200 flex items-center justify-center transition-all cursor-pointer"
                title="Submit search"
              >
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </form>

        {/* Filter Button with Dynamic Selected Filter Count */}
        <button
          type="button"
          onClick={onOpenFilters}
          className={`relative flex items-center gap-1.5 px-3 py-2 rounded-xl border text-[12px] font-medium transition-all shrink-0 cursor-pointer ${
            filterCount > 0
              ? 'bg-[#FF5500]/15 border-[#FF5500] text-white shadow-[0_0_12px_rgba(255,85,0,0.3)]'
              : 'bg-[#14151a] border-[#22242d] text-[#a0a4b2] hover:text-white hover:border-[#333748]'
          }`}
          title="Open filters"
        >
          <SlidersHorizontal
            className={`w-3.5 h-3.5 ${filterCount > 0 ? 'text-[#FF5500]' : 'text-[#8e929e]'}`}
          />
          <span className="hidden xs:inline">Filters</span>

          {filterCount > 0 && (
            <span className="flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#FF5500] text-white text-[10px] font-extrabold shadow-sm">
              {filterCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
};
