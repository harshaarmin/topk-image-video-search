import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Upload, Check, Menu, Image as ImageIcon, Film, Activity, Cpu } from '../ui/icons';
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
  const isCollectionsRoute = location.pathname.startsWith('/collections');
  const isFavoritesRoute = location.pathname.startsWith('/favorites');
  const isActivityRoute = location.pathname.startsWith('/activity');
  const isSettingsRoute = location.pathname.startsWith('/settings');

  const [isMediaDropdownOpen, setIsMediaDropdownOpen] = useState(false);
  const [cloudStatus, setCloudStatus] = useState<{ status: string; engine: string; region: string } | null>(null);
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

  // Fetch health status
  useEffect(() => {
    fetch('/api/health')
      .then(res => res.json())
      .then(data => {
        if (data && data.status === 'ready') {
          setCloudStatus({
            status: 'ready',
            engine: data.engine || 'TopK Cloud',
            region: data.region || 'aws-us-east-1'
          });
        }
      })
      .catch(() => {
        setCloudStatus(null);
      });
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
    if (isActivityRoute) return 'Audit Log & Activity';
    if (isSettingsRoute) return 'Engine Configuration';
    return 'Multimodal Image Discovery';
  };

  return (
    <header className="site-header h-16 px-4 sm:px-7 border-b border-[#20232e] flex items-center justify-between bg-[#0b0d12]/90 shrink-0 text-[13px] relative z-50 backdrop-blur-xl shadow-[0_8px_30px_rgba(0,0,0,0.16)]">
      {/* Left: Navigation Menu & Media Switcher */}
      <div className="flex items-center gap-3 sm:gap-4">
        <button type="button"
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-1.5 rounded-lg border border-[#232635] bg-[#12131a] text-[#8e93a4] hover:text-white hover:border-[#33374b] xl:hidden cursor-pointer transition-colors"
          title="Toggle Navigation Menu"
          aria-label="Toggle Navigation Menu"
        >
          <Menu className="w-4 h-4" />
        </button>

        {/* Media Mode Selector */}
        <div className="relative" ref={dropdownRef}>
          <button type="button"
            onClick={() => setIsMediaDropdownOpen(!isMediaDropdownOpen)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#13141c] hover:bg-[#181a24] border border-[#252838] hover:border-[#ff5500]/50 text-white font-medium text-[12px] transition-all cursor-pointer shadow-xs focus-visible:ring-2 focus-visible:ring-[#ff5500]"
            title="Switch Media Mode"
            aria-expanded={isMediaDropdownOpen}
          >
            {isVideoRoute ? (
              <Film className="w-3.5 h-3.5 text-[#ff8a24]" />
            ) : (
              <ImageIcon className="w-3.5 h-3.5 text-[#ff8a24]" />
            )}
            <span className="font-semibold tracking-tight">
              {isVideoRoute ? 'Videos' : 'Images'}
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-[#7e8396] transition-transform duration-200 ${
                isMediaDropdownOpen ? 'rotate-180 text-white' : ''
              }`}
            />
          </button>

          {isMediaDropdownOpen && (
            <div className="absolute left-0 mt-1.5 w-48 bg-[#111219] border border-[#262939] rounded-xl shadow-2xl py-1.5 z-[100] animate-fade-in text-[12px] divide-y divide-[#1e202d]">
              <div className="px-3 py-1 text-[10px] uppercase font-semibold text-[#666c80] tracking-wider">
                Select Media Library
              </div>
              <div className="py-1">
                <Link
                  to="/library"
                  onClick={() => setIsMediaDropdownOpen(false)}
                  className={`w-full flex items-center justify-between px-3 py-2 text-left transition-colors cursor-pointer ${
                    !isVideoRoute
                      ? 'bg-[#1a1c27] text-white font-medium'
                      : 'text-[#9ea3b5] hover:bg-[#161722] hover:text-white'
                  }`}
                  title="Switch to TopK Image Library"
                >
                  <div className="flex items-center gap-2">
                    <ImageIcon className={`w-3.5 h-3.5 ${!isVideoRoute ? 'text-[#ff8a24]' : 'text-[#7e8396]'}`} />
                    <span>Images (402 assets)</span>
                  </div>
                  {!isVideoRoute && <Check className="w-3.5 h-3.5 text-[#ff8a24]" />}
                </Link>
                <Link
                  to="/video-library"
                  onClick={() => setIsMediaDropdownOpen(false)}
                  className={`w-full flex items-center justify-between px-3 py-2 text-left transition-colors cursor-pointer ${
                    isVideoRoute
                      ? 'bg-[#1a1c27] text-white font-medium'
                      : 'text-[#9ea3b5] hover:bg-[#161722] hover:text-white'
                  }`}
                  title="Switch to TopK Video Library"
                >
                  <div className="flex items-center gap-2">
                    <Film className={`w-3.5 h-3.5 ${isVideoRoute ? 'text-[#ff8a24]' : 'text-[#7e8396]'}`} />
                    <span>Videos (9 titles / 64 scenes)</span>
                  </div>
                  {isVideoRoute && <Check className="w-3.5 h-3.5 text-[#ff8a24]" />}
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Clean Breadcrumb Hierarchy */}
        <div className="hidden sm:flex items-center gap-2 text-[#686e80] text-xs">
          <span className="text-[#ff8a24]">/</span>
          <span className="text-[#e2e5ed] font-medium truncate max-w-[200px] md:max-w-none">
            {getBreadcrumb()}
          </span>
        </div>
      </div>

      {/* Right Header Actions */}
      <div className="flex items-center gap-3">
        {/* Live TopK Cloud Engine Status Pill */}
        <div
          className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-[#12131b] border border-[#232635] text-[11px] text-[#9196a8]"
          title="Direct connection to TopK Cloud Vector Engine (topk-sdk Python)"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.65)] animate-pulse" />
          <span className="font-medium text-emerald-400">TopK Cloud</span>
          <span className="text-[#555a6d]">·</span>
          <span className="text-[#7e8396]">{cloudStatus?.region || 'aws-us-east-1'}</span>
        </div>

        {/* Upload Action */}
        <button type="button"
          onClick={() => setIsUploadModalOpen(true)}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white text-black hover:bg-neutral-200 transition-colors font-semibold text-[12px] cursor-pointer shadow-xs active:scale-95 focus-visible:ring-2 focus-visible:ring-white"
          title="Upload Visual Assets"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Upload</span>
        </button>

        {/* User Identity Avatar */}
        <div
          className="w-7 h-7 rounded-full bg-[#1f212d] border border-[#303446] flex items-center justify-center text-[11px] font-semibold text-[#e1e4ef] select-none shrink-0"
          title="Signed in as Team Lead"
        >
          HS
        </div>
      </div>
    </header>
  );
};
