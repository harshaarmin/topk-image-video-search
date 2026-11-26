import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Upload, Check, Menu, Image as ImageIcon, Film, Cpu, Sun, Moon } from '../ui/icons';
import { useLibrary } from '../../context/LibraryContext';
import { useTheme } from '../../context/ThemeContext';
import { Link, useLocation } from 'react-router-dom';
import { ProfileDropdown } from './ProfileDropdown';

export const Header: React.FC = () => {
  const {
    setIsUploadModalOpen,
    isSidebarOpen,
    setIsSidebarOpen
  } = useLibrary();

  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const isVideoRoute = location.pathname.startsWith('/video-library');
  const isCollectionsRoute = location.pathname.startsWith('/collections');
  const isFavoritesRoute = location.pathname.startsWith('/favorites');
  const isSettingsRoute = location.pathname.startsWith('/settings');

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

  // Determine breadcrumb label
  const getBreadcrumb = () => {
    if (location.pathname.startsWith('/video-library/')) {
      const parts = location.pathname.split('/');
      return `Video Scene Workspace · ${parts[2] || 'Detail'}`;
    }
    if (isVideoRoute) return 'Video Scene Retrieval';
    if (isCollectionsRoute) return 'Curated Collections';
    if (isFavoritesRoute) return 'Favorited Assets';
    if (isSettingsRoute) return 'Engine Configuration';
    return 'Multimodal Image Discovery';
  };

  const isLight = theme === 'light';

  return (
    <header className={`site-header h-16 px-4 sm:px-7 border-b flex items-center justify-between shrink-0 text-[13px] relative z-50 backdrop-blur-xl transition-colors ${
      isLight
        ? 'bg-white/95 border-[#e2e4ea] text-[#121316] shadow-[0_4px_20px_rgba(0,0,0,0.03)]'
        : 'bg-[#0b0d12]/90 border-[#20232e] text-white shadow-[0_8px_30px_rgba(0,0,0,0.16)]'
    }`}>
      {/* Left: Navigation Menu & Media Switcher */}
      <div className="flex items-center gap-3 sm:gap-4">
        <button type="button"
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className={`p-1.5 rounded-lg border xl:hidden cursor-pointer transition-colors ${
            isLight
              ? 'border-[#e2e4ea] bg-white text-[#525866] hover:text-[#121316] hover:bg-[#f5f3ef]'
              : 'border-[#232635] bg-[#12131a] text-[#717688] hover:text-white hover:border-[#33374b]'
          }`}
          title="Toggle Navigation Menu"
          aria-label="Toggle Navigation Menu"
        >
          <Menu className="w-4 h-4" />
        </button>

        {/* Media Mode Selector */}
        <div className="relative" ref={dropdownRef}>
          <button type="button"
            onClick={() => setIsMediaDropdownOpen(!isMediaDropdownOpen)}
            className={`h-[36px] min-h-[36px] max-h-[36px] w-[130px] justify-between flex items-center gap-2 px-3 rounded-xl border font-medium text-[12px] transition-all cursor-pointer shadow-xs focus-visible:ring-2 focus-visible:ring-[#ff5500] shrink-0 whitespace-nowrap select-none ${
              isLight
                ? 'bg-white hover:bg-[#f5f3ef] border-[#e2e4ea] hover:border-[#ff5500]/50 text-[#121316]'
                : 'bg-[#13141c] hover:bg-[#181a24] border-[#252838] hover:border-[#ff5500]/50 text-white'
            }`}
            title="Switch Media Mode"
            aria-expanded={isMediaDropdownOpen}
          >
            <span className="flex items-center gap-2 shrink-0">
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
              className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                isMediaDropdownOpen ? 'rotate-180' : ''
              } ${isLight ? 'text-[#64748b]' : 'text-[#717688]'}`}
            />
          </button>

          {isMediaDropdownOpen && (
            <div className={`absolute left-0 mt-1.5 w-48 border rounded-xl shadow-2xl py-1.5 z-[100] animate-fade-in text-[12px] divide-y ${
              isLight
                ? 'bg-white border-[#e2e4ea] divide-[#f0ede8] shadow-[0_12px_36px_rgba(0,0,0,0.1)]'
                : 'bg-[#111219] border-[#262939] divide-[#1e202d]'
            }`}>
              <div className={`px-3 py-1 text-[10px] uppercase font-semibold tracking-wider ${
                isLight ? 'text-[#717688]' : 'text-[#717688]'
              }`}>
                Select Media Library
              </div>
              <div className="py-1">
                <Link
                  to="/library"
                  onClick={() => setIsMediaDropdownOpen(false)}
                  className={`w-full flex items-center justify-between px-3 py-2 text-left transition-colors cursor-pointer ${
                    !isVideoRoute
                      ? isLight ? 'bg-[#fff4ec] text-[#ff5500] font-semibold' : 'bg-[#1a1c27] text-white font-medium'
                      : isLight ? 'text-[#525866] hover:bg-[#f5f3ef] hover:text-[#121316]' : 'text-[#9ea3b8] hover:bg-[#161722] hover:text-white'
                  }`}
                  title="Switch to TopK Image Library"
                >
                  <div className="flex items-center gap-2">
                    <ImageIcon className={`w-3.5 h-3.5 ${!isVideoRoute ? 'text-[#ff5500]' : isLight ? 'text-[#717688]' : 'text-[#717688]'}`} />
                    <span>Images</span>
                  </div>
                  {!isVideoRoute && <Check className="w-3.5 h-3.5 text-[#ff5500]" />}
                </Link>
                <Link
                  to="/video-library"
                  onClick={() => setIsMediaDropdownOpen(false)}
                  className={`w-full flex items-center justify-between px-3 py-2 text-left transition-colors cursor-pointer ${
                    isVideoRoute
                      ? isLight ? 'bg-[#fff4ec] text-[#ff5500] font-semibold' : 'bg-[#1a1c27] text-white font-medium'
                      : isLight ? 'text-[#525866] hover:bg-[#f5f3ef] hover:text-[#121316]' : 'text-[#9ea3b8] hover:bg-[#161722] hover:text-white'
                  }`}
                  title="Switch to TopK Video Library"
                >
                  <div className="flex items-center gap-2">
                    <Film className={`w-3.5 h-3.5 ${isVideoRoute ? 'text-[#ff5500]' : isLight ? 'text-[#717688]' : 'text-[#717688]'}`} />
                    <span>Videos</span>
                  </div>
                  {isVideoRoute && <Check className="w-3.5 h-3.5 text-[#ff5500]" />}
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Clean Breadcrumb Hierarchy */}
        <div className="hidden sm:flex items-center gap-2 text-[#717688] text-xs">
          <span className="text-[#ff5500]">/</span>
          <span className={`font-medium truncate max-w-[200px] md:max-w-none ${
            isLight ? 'text-[#121316]' : 'text-white'
          }`}>
            {getBreadcrumb()}
          </span>
        </div>
      </div>

      {/* Right Header Actions */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Theme Toggle Button */}
        <button
          type="button"
          onClick={toggleTheme}
          className={`theme-toggle-btn h-[36px] min-h-[36px] max-h-[36px] px-2.5 sm:px-3 rounded-xl flex items-center gap-1.5 border transition-all cursor-pointer shadow-xs active:scale-95 shrink-0 ${
            theme === 'light'
              ? 'bg-white border-[#e2e4ea] text-[#121316] hover:bg-[#f4f3f0] hover:border-[#c7ced8]'
              : 'bg-[#13141c] border-[#252838] text-[#9ea3b8] hover:text-white hover:border-[#383d52]'
          }`}
          title={theme === 'light' ? 'Switch to Dark Theme' : 'Switch to White Theme'}
          aria-label="Toggle visual theme"
        >
          {theme === 'light' ? (
            <Moon className="w-3.5 h-3.5 text-[#ff5500]" />
          ) : (
            <Sun className="w-3.5 h-3.5 text-[#ff8a24]" />
          )}
          <span className="hidden lg:inline text-[11.5px] font-medium tracking-tight">
            {theme === 'light' ? 'Dark' : 'Light'}
          </span>
        </button>

        {/* Upload Action */}
        <button type="button"
          onClick={() => setIsUploadModalOpen(true)}
          className={`upload-cta h-[36px] min-h-[36px] max-h-[36px] flex items-center gap-1.5 px-3.5 rounded-xl font-semibold text-[12px] cursor-pointer shadow-xs active:scale-95 transition-all shrink-0 ${
            isLight
              ? 'bg-[#121316] text-white hover:bg-[#23252d]'
              : 'bg-white text-black hover:bg-neutral-200'
          }`}
          style={isLight ? { backgroundColor: '#121316', color: '#ffffff' } : { backgroundColor: '#ffffff', color: '#121316' }}
          title="Upload Visual Assets"
        >
          <Upload className="w-3.5 h-3.5 shrink-0" style={{ color: isLight ? '#ffffff' : '#121316', stroke: isLight ? '#ffffff' : '#121316' }} />
          <span style={{ color: isLight ? '#ffffff' : '#121316' }}>Upload</span>
        </button>

        {/* User Identity Avatar with Settings Dropdown */}
        <ProfileDropdown />
      </div>
    </header>
  );
};
