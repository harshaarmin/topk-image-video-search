import React, { useState } from 'react';
import {
  ChevronDown,
  Upload,
  Folder,
  Search,
  SlidersHorizontal,
  ArrowRight,
  X,
  Image as ImageIcon,
  Film
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { Link, useLocation } from 'react-router-dom';

interface MobileHeaderProps {
  onOpenFilters: () => void;
}

export const MobileHeader: React.FC<MobileHeaderProps> = ({ onOpenFilters }) => {
  const location = useLocation();
  const isVideoRoute = location.pathname.startsWith('/video-library');

  const {
    searchQuery,
    setSearchQuery,
    executeTraditionalSearch,
    activeFilterChips,
    setIsUploadModalOpen
  } = useLibrary();

  const [selectedCollection, setSelectedCollection] = useState('Product library');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const filterCount = activeFilterChips.length;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeTraditionalSearch(searchQuery);
  };

  return (
    <header className="md:hidden flex flex-col bg-[#0b0c0e] border-b border-[#181920] shrink-0 z-30">
      {/* Top Bar: TopK Logo, Media Selector & Upload Button */}
      <div className="flex items-center justify-between px-3.5 py-2.5">
        {/* TopK Brand + Media Switcher */}
        <div className="flex items-center gap-2.5">
          <Link to="/library" className="flex items-center gap-1.5">
            <img
              src="/branding/topk-logo.png"
              alt="TopK"
              className="w-5 h-5 object-contain"
            />
            <span className="font-bold text-sm tracking-tight text-white">TopK</span>
          </Link>

          {/* Compact Mobile Media Switcher */}
          <div className="flex items-center bg-[#13141a] p-0.5 rounded-lg border border-[#21232d] text-[11px]">
            <a
              href="http://localhost:3000/library"
              className={`flex items-center gap-1 px-2 py-0.5 rounded-md font-medium transition-all ${
                !isVideoRoute
                  ? 'bg-[#22242e] text-white shadow-xs'
                  : 'text-[#828695] hover:text-white'
              }`}
              title="Switch to TopK Image Library (localhost:3000)"
            >
              <ImageIcon className={`w-3 h-3 ${!isVideoRoute ? 'text-[#FF8A24]' : 'text-white'}`} />
              <span>Images</span>
            </a>
            <Link
              to="/video-library"
              className={`flex items-center gap-1 px-2 py-0.5 rounded-md font-medium transition-all ${
                isVideoRoute
                  ? 'bg-[#22242e] text-white shadow-xs'
                  : 'text-[#828695] hover:text-white'
              }`}
            >
              <Film className={`w-3 h-3 ${isVideoRoute ? 'text-[#FF8A24]' : 'text-white'}`} />
              <span>Videos</span>
            </Link>
          </div>
        </div>

        {/* Right Actions: Collection Selector Dropdown & Upload Button */}
        <div className="flex items-center gap-2">
          {/* Library Selector */}
          <div className="relative">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-[#14151a] border border-[#22242d] text-[11px] text-[#d6d8df] hover:text-white transition-colors"
            >
              <Folder className="w-3 h-3 text-[#8e929e]" />
              <span className="truncate max-w-[80px]">{selectedCollection}</span>
              <ChevronDown className="w-3 h-3 text-[#727685]" />
            </button>

            {isDropdownOpen && (
              <div className="absolute right-0 mt-1.5 w-44 bg-[#14151b] border border-[#262833] rounded-lg shadow-xl py-1 z-50 text-[11.5px]">
                {['Product library', 'Winter campaign', 'Editorial catalog', 'All assets'].map(name => (
                  <button
                    key={name}
                    onClick={() => {
                      setSelectedCollection(name);
                      setIsDropdownOpen(false);
                    }}
                    className="w-full text-left px-3 py-1.5 text-[#d0d3dc] hover:bg-[#1f212a] hover:text-white"
                  >
                    {name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Upload Button */}
          <button
            onClick={() => setIsUploadModalOpen(true)}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white text-black font-semibold text-[11.5px] shadow-xs active:scale-95 transition-all cursor-pointer"
          >
            <Upload className="w-3 h-3" />
            <span>Upload</span>
          </button>
        </div>
      </div>

      {/* Fixed Section Below Top Bar: Image Search Bar + Filter Icon (only for Image Library) */}
      {!isVideoRoute && (
        <div className="px-3 pb-2.5 flex items-center gap-2">
          {/* Mobile Search Form */}
          <form onSubmit={handleSearchSubmit} className="flex-1 relative">
            <div className="relative flex items-center w-full bg-[#14151a] border border-[#242632] hover:border-[#383b4b] focus-within:border-[#4d5166] rounded-xl px-3 py-1.5 transition-all">
              <Search className="w-3.5 h-3.5 text-[#727685] shrink-0 mr-2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search by filename, tag or asset ID..."
                className="w-full bg-transparent text-[12px] text-white placeholder-[#5a5e6d] focus:outline-none pr-16"
              />

              <div className="absolute right-1.5 flex items-center gap-1">
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="p-1 text-[#727685] hover:text-white rounded-md cursor-pointer"
                    title="Clear search"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}

                <button
                  type="button"
                  className="p-1 text-[#727685] hover:text-white rounded-md cursor-pointer"
                  title="Visual search"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                </button>

                <button
                  type="submit"
                  className="w-6 h-6 rounded-full bg-white text-black hover:bg-neutral-200 flex items-center justify-center transition-all cursor-pointer"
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

            {/* Number of selected filters displayed directly in the filter icon */}
            {filterCount > 0 && (
              <span className="flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#FF5500] text-white text-[10.5px] font-extrabold shadow-sm">
                {filterCount}
              </span>
            )}
          </button>
        </div>
      )}
    </header>
  );
};
