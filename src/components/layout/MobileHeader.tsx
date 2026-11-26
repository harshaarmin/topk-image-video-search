import React, { useState, useRef, useEffect } from 'react';
import {
  ChevronDown,
  Upload,
  Image as ImageIcon,
  Film,
  Check
} from '../ui/icons';
import { useLibrary } from '../../context/LibraryContext';
import { Link, useLocation } from 'react-router-dom';
import { ProfileDropdown } from './ProfileDropdown';

interface MobileHeaderProps {
  onOpenFilters?: () => void;
}

export const MobileHeader: React.FC<MobileHeaderProps> = () => {
  const location = useLocation();
  const isVideoRoute = location.pathname.startsWith('/video-library');

  const { setIsUploadModalOpen } = useLibrary();

  const [isMediaDropdownOpen, setIsMediaDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsMediaDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="site-mobile-header md:hidden flex flex-col bg-[#0b0c0e]/95 border-b border-[#181920] shrink-0 sticky top-0 z-50 shadow-md backdrop-blur-xl">
      {/* Top Bar: TopK Logo + Video/Image Dropdown Switcher + Upload Button */}
      <div className="flex items-center justify-between gap-2 px-4 py-3">
        {/* TopK Brand + Top Dropdown Media Switcher */}
        <div className="flex items-center gap-2 min-w-0">
          <Link to="/library" className="flex items-center gap-1.5 shrink-0" title="TopK Home">
            <img
              src="/branding/topk-logo.png"
              alt="TopK"
              className="w-5 h-5 object-contain"
            />
            <span className="font-bold text-sm tracking-tight text-white">TopK</span>
          </Link>

          {/* Top Dropdown Button to Switch Between Image and Video */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setIsMediaDropdownOpen(!isMediaDropdownOpen)}
              className="h-[36px] min-h-[36px] max-h-[36px] w-[118px] justify-between flex items-center gap-1.5 px-2.5 rounded-xl bg-[#14151b] border border-[#242634] hover:border-[#FF8A24]/60 text-white font-medium text-[12px] transition-all cursor-pointer shadow-xs active:scale-95 shrink-0 whitespace-nowrap select-none"
              title="Switch Media Library"
            >
              <span className="flex items-center gap-1.5 shrink-0">
                {isVideoRoute ? (
                  <Film className="w-3.5 h-3.5 text-[#FF8A24] shrink-0" />
                ) : (
                  <ImageIcon className="w-3.5 h-3.5 text-[#FF8A24] shrink-0" />
                )}
                <span className="font-semibold tracking-tight whitespace-nowrap">
                  {isVideoRoute ? 'Videos' : 'Images'}
                </span>
              </span>
              <ChevronDown
                className={`w-3 h-3 text-[#717688] shrink-0 transition-transform duration-200 ${
                  isMediaDropdownOpen ? 'rotate-180 text-white' : ''
                }`}
              />
            </button>

            {isMediaDropdownOpen && (
              <div className="absolute left-0 mt-1.5 w-44 bg-[#121319] border border-[#262836] rounded-xl shadow-2xl py-1.5 z-[100] animate-fade-in text-[12px]">
                <div className="px-3 py-1 text-[10px] uppercase font-semibold text-[#717688] tracking-wider">
                  Select Library
                </div>
                <Link
                  to="/library"
                  onClick={() => setIsMediaDropdownOpen(false)}
                  className={`w-full flex items-center justify-between px-3 py-2 text-left transition-colors ${
                    !isVideoRoute
                      ? 'bg-[#1c1d26] text-white font-medium'
                      : 'text-[#9ea3b8] hover:bg-[#1a1b24] hover:text-white'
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
                      : 'text-[#9ea3b8] hover:bg-[#1a1b24] hover:text-white'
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

        {/* Right Actions: Upload Button + Profile Dropdown */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsUploadModalOpen(true)}
            className="compact-btn h-[36px] flex items-center gap-1.5 px-3 rounded-xl bg-white text-black font-semibold text-[12px] shadow-xs active:scale-95 transition-all cursor-pointer hover:bg-neutral-200 shrink-0"
            title="Upload Assets"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload</span>
          </button>

          <ProfileDropdown align="right" size="sm" />
        </div>
      </div>
    </header>
  );
};
