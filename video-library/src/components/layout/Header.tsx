import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Upload, Check, Menu, Image as ImageIcon, Film } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { Link, useLocation } from 'react-router-dom';

export const Header: React.FC = () => {
  const {
    setIsUploadModalOpen,
    isSidebarOpen,
    setIsSidebarOpen
  } = useLibrary();

  const location = useLocation();
  const isVideoRoute = location.pathname.startsWith('/video-library');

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

  return (
    <header className="h-14 px-4 sm:px-6 border-b border-[#181920] flex items-center justify-between bg-[#0b0c0e] shrink-0 text-[13px] relative z-20">
      {/* Left: Hamburger (visible on tablet < 1180px) & Top Dropdown Media Switcher */}
      <div className="flex items-center gap-3 sm:gap-4">
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-1.5 rounded-lg border border-[#22242d] bg-[#14151a] text-[#8e929e] hover:text-white xl:hidden cursor-pointer"
          title="Toggle Navigation"
        >
          <Menu className="w-4 h-4" />
        </button>

        {/* Top Dropdown Button to Switch Between Image and Video */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsMediaDropdownOpen(!isMediaDropdownOpen)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#14151b] hover:bg-[#1a1b22] border border-[#242634] hover:border-[#FF8A24]/60 text-white font-medium text-[12.5px] transition-all cursor-pointer shadow-xs"
            title="Switch Media Library"
          >
            {isVideoRoute ? (
              <Film className="w-3.5 h-3.5 text-[#FF8A24]" />
            ) : (
              <ImageIcon className="w-3.5 h-3.5 text-[#FF8A24]" />
            )}
            <span className="font-semibold tracking-tight">
              {isVideoRoute ? 'Videos' : 'Images'}
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-[#7e8292] transition-transform duration-200 ${
                isMediaDropdownOpen ? 'rotate-180 text-white' : ''
              }`}
            />
          </button>

          {isMediaDropdownOpen && (
            <div className="absolute left-0 mt-1.5 w-44 bg-[#121319] border border-[#262836] rounded-xl shadow-2xl py-1.5 z-50 animate-fade-in text-[12px]">
              <div className="px-3 py-1 text-[10px] uppercase font-semibold text-[#666a7a] tracking-wider">
                Select Library
              </div>
              <a
                href="http://localhost:3000/library"
                onClick={() => setIsMediaDropdownOpen(false)}
                className={`w-full flex items-center justify-between px-3 py-2 text-left transition-colors cursor-pointer ${
                  !isVideoRoute
                    ? 'bg-[#1c1d26] text-white font-medium'
                    : 'text-[#9da1b0] hover:bg-[#1a1b24] hover:text-white'
                }`}
                title="Switch to TopK Image Library (localhost:3000)"
              >
                <div className="flex items-center gap-2">
                  <ImageIcon className={`w-3.5 h-3.5 ${!isVideoRoute ? 'text-[#FF8A24]' : 'text-white'}`} />
                  <span>Images</span>
                </div>
                {!isVideoRoute && <Check className="w-3.5 h-3.5 text-[#FF8A24]" />}
              </a>
              <Link
                to="/video-library"
                onClick={() => setIsMediaDropdownOpen(false)}
                className={`w-full flex items-center justify-between px-3 py-2 text-left transition-colors cursor-pointer ${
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

        {/* Breadcrumb Info */}
        <div className="hidden sm:flex items-center gap-2 text-[#8e929e] text-xs">
          <span>/</span>
          <span className="text-[#d0d3dc] font-normal truncate max-w-[140px] md:max-w-none">
            {isVideoRoute ? 'Video-campaigns' : 'Product-images'}
          </span>
        </div>
      </div>

      {/* Header Actions */}
      <div className="flex items-center gap-2.5">
        {/* Upload Button (Permanent in header, never scrolls away) */}
        <button
          onClick={() => setIsUploadModalOpen(true)}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white text-black hover:bg-neutral-200 transition-colors font-semibold text-[12px] cursor-pointer shadow-xs active:scale-95"
          title="Upload Video Assets"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Upload</span>
        </button>

        {/* User Avatar */}
        <div
          className="w-7 h-7 rounded-full bg-[#262832] border border-[#363946] flex items-center justify-center text-[11px] font-medium text-white select-none shrink-0"
          title="Howard S."
        >
          HS
        </div>
      </div>
    </header>
  );
};
