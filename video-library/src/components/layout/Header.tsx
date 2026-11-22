import React, { useState } from 'react';
import { ChevronDown, Upload, Folder, Check, Menu, Image as ImageIcon, Film } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { Link, NavLink, useLocation } from 'react-router-dom';

export const Header: React.FC = () => {
  const {
    collections,
    setIsUploadModalOpen,
    isSidebarOpen,
    setIsSidebarOpen
  } = useLibrary();

  const location = useLocation();
  const isVideoRoute = location.pathname.startsWith('/video-library');

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedCollection, setSelectedCollection] = useState('Product library');

  return (
    <header className="h-14 px-4 sm:px-6 border-b border-[#181920] flex items-center justify-between bg-[#0b0c0e] shrink-0 text-[13px] relative z-20">
      {/* Left: Hamburger (visible on tablet < 1180px) & Media Switcher */}
      <div className="flex items-center gap-3 sm:gap-4">
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-1.5 rounded-lg border border-[#22242d] bg-[#14151a] text-[#8e929e] hover:text-white xl:hidden cursor-pointer"
          title="Toggle Navigation"
        >
          <Menu className="w-4 h-4" />
        </button>

        {/* Compact Media Switcher (Images vs Videos) */}
        <div className="flex items-center bg-[#121319] p-0.5 rounded-lg border border-[#21232d] text-[12px]">
          <a
            href="http://localhost:3000/library"
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md font-medium transition-all ${
              !isVideoRoute
                ? 'bg-[#22242e] text-white shadow-xs'
                : 'text-[#828695] hover:text-white'
            }`}
            title="Switch to TopK Image Library (localhost:3000)"
          >
            <ImageIcon className={`w-3.5 h-3.5 ${!isVideoRoute ? 'text-[#FF8A24]' : 'text-white'}`} />
            <span>Images</span>
          </a>
          <Link
            to="/video-library"
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md font-medium transition-all ${
              isVideoRoute
                ? 'bg-[#22242e] text-white shadow-xs'
                : 'text-[#828695] hover:text-white'
            }`}
          >
            <Film className={`w-3.5 h-3.5 ${isVideoRoute ? 'text-[#FF8A24]' : 'text-white'}`} />
            <span>Videos</span>
          </Link>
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
        {/* Collection Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#14151a] hover:bg-[#1a1b22] border border-[#22242d] text-[#d6d8df] hover:text-white transition-colors cursor-pointer text-[12px]"
          >
            <Folder className="w-3.5 h-3.5 text-[#8e929e]" />
            <span className="truncate max-w-[110px] sm:max-w-none">{selectedCollection}</span>
            <ChevronDown className="w-3.5 h-3.5 text-[#727685] ml-0.5" />
          </button>

          {isDropdownOpen && (
            <div className="absolute right-0 mt-1.5 w-48 bg-[#14151b] border border-[#262833] rounded-lg shadow-xl py-1 z-50 text-[12px]">
              <div className="px-3 py-1.5 text-[10px] uppercase font-semibold text-[#666a78] tracking-wider">
                Select Library
              </div>
              {['Product library', 'Winter campaign', 'Editorial catalog', 'All assets'].map(name => (
                <button
                  key={name}
                  onClick={() => {
                    setSelectedCollection(name);
                    setIsDropdownOpen(false);
                  }}
                  className="w-full flex items-center justify-between px-3 py-1.5 text-left text-[#d0d3dc] hover:bg-[#1f212a] hover:text-white cursor-pointer"
                >
                  <span>{name}</span>
                  {selectedCollection === name && <Check className="w-3.5 h-3.5 text-white" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Upload Button */}
        <button
          onClick={() => setIsUploadModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-black hover:bg-neutral-200 transition-colors font-medium text-[12px] cursor-pointer shadow-xs"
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
