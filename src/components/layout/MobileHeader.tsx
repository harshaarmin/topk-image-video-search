import React, { useState, useRef, useEffect } from 'react';
import {
  ChevronDown,
  Upload,
  Image as ImageIcon,
  Film,
  Check,
  Sun,
  Moon
} from '../ui/icons';
import { useLibrary } from '../../context/LibraryContext';
import { useTheme } from '../../context/ThemeContext';
import { Link, useLocation } from 'react-router-dom';
import { ProfileDropdown } from './ProfileDropdown';

interface MobileHeaderProps {
  onOpenFilters?: () => void;
}

export const MobileHeader: React.FC<MobileHeaderProps> = () => {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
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

  const isLight = theme === 'light';

  return (
    <header className={`site-mobile-header md:hidden flex flex-col border-b shrink-0 sticky top-0 z-50 shadow-md backdrop-blur-xl transition-colors ${
      isLight ? 'bg-white/95 border-[#e2e4ea] text-[#121316]' : 'bg-[#0b0c0e]/95 border-[#181920]'
    }`}>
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
            <span className={`font-bold text-sm tracking-tight ${isLight ? 'text-[#121316]' : 'text-white'}`}>TopK</span>
          </Link>

          {/* Top Dropdown Button to Switch Between Image and Video */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setIsMediaDropdownOpen(!isMediaDropdownOpen)}
              className={`h-[36px] min-h-[36px] max-h-[36px] w-[118px] justify-between flex items-center gap-1.5 px-2.5 rounded-xl border font-medium text-[12px] transition-all cursor-pointer shadow-xs active:scale-95 shrink-0 whitespace-nowrap select-none ${
                isLight
                  ? 'bg-white border-[#e2e4ea] hover:border-[#ff5500]/60 text-[#121316]'
                  : 'bg-[#14151b] border-[#242634] hover:border-[#FF8A24]/60 text-white'
              }`}
              title="Switch Media Library"
            >
              <span className="flex items-center gap-1.5 shrink-0">
                {isVideoRoute ? (
                  <Film className="w-3.5 h-3.5 text-[#ff5500] shrink-0" />
                ) : (
                  <ImageIcon className="w-3.5 h-3.5 text-[#ff5500] shrink-0" />
                )}
                <span className="font-semibold tracking-tight whitespace-nowrap">
                  {isVideoRoute ? 'Videos' : 'Images'}
                </span>
              </span>
              <ChevronDown
                className={`w-3 h-3 shrink-0 transition-transform duration-200 ${
                  isMediaDropdownOpen ? 'rotate-180' : ''
                } ${isLight ? 'text-[#64748b]' : 'text-[#717688]'}`}
              />
            </button>

            {isMediaDropdownOpen && (
              <div className={`absolute left-0 mt-1.5 w-44 border rounded-xl shadow-2xl py-1.5 z-[100] animate-fade-in text-[12px] divide-y ${
                isLight
                  ? 'bg-white border-[#e2e4ea] divide-[#f0ede8] shadow-[0_12px_36px_rgba(0,0,0,0.1)]'
                  : 'bg-[#121319] border-[#262836] divide-[#1e202d]'
              }`}>
                <div className="px-3 py-1 text-[10px] uppercase font-semibold text-[#717688] tracking-wider">
                  Select Library
                </div>
                <Link
                  to="/library"
                  onClick={() => setIsMediaDropdownOpen(false)}
                  className={`w-full flex items-center justify-between px-3 py-2 text-left transition-colors ${
                    !isVideoRoute
                      ? isLight ? 'bg-[#fff4ec] text-[#ff5500] font-semibold' : 'bg-[#1c1d26] text-white font-medium'
                      : isLight ? 'text-[#525866] hover:bg-[#f5f3ef] hover:text-[#121316]' : 'text-[#9ea3b8] hover:bg-[#1a1b24] hover:text-white'
                  }`}
                  title="Switch to TopK Image Library"
                >
                  <div className="flex items-center gap-2">
                    <ImageIcon className={`w-3.5 h-3.5 ${!isVideoRoute ? 'text-[#ff5500]' : isLight ? 'text-[#717688]' : 'text-white'}`} />
                    <span>Images</span>
                  </div>
                  {!isVideoRoute && <Check className="w-3.5 h-3.5 text-[#ff5500]" />}
                </Link>
                <Link
                  to="/video-library"
                  onClick={() => setIsMediaDropdownOpen(false)}
                  className={`w-full flex items-center justify-between px-3 py-2 text-left transition-colors ${
                    isVideoRoute
                      ? isLight ? 'bg-[#fff4ec] text-[#ff5500] font-semibold' : 'bg-[#1c1d26] text-white font-medium'
                      : isLight ? 'text-[#525866] hover:bg-[#f5f3ef] hover:text-[#121316]' : 'text-[#9ea3b8] hover:bg-[#1a1b24] hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Film className={`w-3.5 h-3.5 ${isVideoRoute ? 'text-[#ff5500]' : isLight ? 'text-[#717688]' : 'text-white'}`} />
                    <span>Videos</span>
                  </div>
                  {isVideoRoute && <Check className="w-3.5 h-3.5 text-[#ff5500]" />}
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Right Actions: Theme Toggle + Upload Button + Profile with Settings Dropdown */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            className={`compact-btn h-[36px] w-[36px] flex items-center justify-center rounded-xl border transition-all cursor-pointer shadow-xs active:scale-95 shrink-0 ${
              isLight
                ? 'bg-white border-[#e2e4ea] text-[#121316] hover:bg-[#f4f3f0]'
                : 'bg-[#14151b] border-[#242634] text-[#9ea3b8] hover:text-white'
            }`}
            title={isLight ? 'Switch to Dark Theme' : 'Switch to White Theme'}
            aria-label="Toggle theme"
          >
            {isLight ? (
              <Moon className="w-3.5 h-3.5 text-[#ff5500]" />
            ) : (
              <Sun className="w-3.5 h-3.5 text-[#ff8a24]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsUploadModalOpen(true)}
            className={`upload-cta compact-btn h-[36px] flex items-center gap-1.5 px-3 rounded-xl font-semibold text-[12px] shadow-xs active:scale-95 transition-all cursor-pointer shrink-0 ${
              isLight
                ? 'bg-[#121316] text-white hover:bg-[#23252d]'
                : 'bg-white text-black hover:bg-neutral-200'
            }`}
            style={isLight ? { backgroundColor: '#121316', color: '#ffffff' } : { backgroundColor: '#ffffff', color: '#121316' }}
            title="Upload Assets"
          >
            <Upload className="w-3.5 h-3.5 shrink-0" style={{ color: isLight ? '#ffffff' : '#121316', stroke: isLight ? '#ffffff' : '#121316' }} />
            <span style={{ color: isLight ? '#ffffff' : '#121316' }}>Upload</span>
          </button>
          <ProfileDropdown />
        </div>
      </div>
    </header>
  );
};
