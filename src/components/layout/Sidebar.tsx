import React, { useState, useMemo } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Image as ImageIcon,
  Film,
  Folder,
  Heart,
  Home,
  ChevronDown,
  ChevronUp,
  X,
  SlidersHorizontal,
  RotateCcw
} from '../ui/icons';
import { useLibrary } from '../../context/LibraryContext';
import { useVideoLibrary } from '../../context/VideoLibraryContext';
import { useTheme } from '../../context/ThemeContext';
import { DominantColor, Orientation } from '../../types';

interface SidebarProps {
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onCloseMobile }) => {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const location = useLocation();
  const isVideoRoute = location.pathname.startsWith('/video-library');
  const isImageRoute = location.pathname === '/' || location.pathname.startsWith('/library') || location.pathname.startsWith('/asset/');
  const showFilters = isImageRoute || isVideoRoute;

  // Image Library Context
  const {
    activeFilters,
    setFilter,
    resetAllFilters,
    allAssets,
    favouriteAssets,
    activeFilterChips
  } = useLibrary();

  // Video Library Context
  const {
    activeFilters: videoFilters,
    setFilter: setVideoFilter,
    resetAllFilters: resetAllVideoFilters,
    allVideos
  } = useVideoLibrary();

  // Accordion open/close states
  const [openSections, setOpenSections] = useState({
    category: true,
    orientation: true,
    color: true,
    added: true,
    duration: true,
    resolution: true
  });

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  // Image categories
  const categories = [
    'Footwear',
    'Apparel',
    'Accessories',
    'Lifestyle',
    'Portraits',
    'Architecture',
    'Documents & Bills',
    'Electronics',
    'Culinary'
  ];

  // Video categories
  const videoCategories = [
    'Commercials',
    'Lifestyle',
    'Nature',
    'Aerial',
    'Studio',
    'Architecture',
    'Fashion',
    'Sports',
    'Culinary',
    'Interview',
    'Product'
  ];

  // Dynamically compute category counts from loaded assets
  const dynamicCategoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const cat of categories) {
      counts[cat] = allAssets.filter(a => a.category.toLowerCase() === cat.toLowerCase()).length;
    }
    return counts;
  }, [allAssets]);

  // Video category counts
  const dynamicVideoCategoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const cat of videoCategories) {
      counts[cat] = allVideos.filter(v => v.category.toLowerCase().includes(cat.toLowerCase())).length;
    }
    return counts;
  }, [allVideos]);

  // Active filter count calculation
  const activeImageFiltersCount = useMemo(() => {
    let count = 0;
    if (activeFilters.categories && activeFilters.categories.length > 0) {
      count += activeFilters.categories.length;
    } else if (activeFilters.category) {
      count++;
    }
    if (activeFilters.dominantColor) count++;
    if (activeFilters.orientation && activeFilters.orientation !== 'any') count++;
    if (activeFilters.addedDate && activeFilters.addedDate !== 'any_time') count++;
    if (activeFilters.excludePeople) count++;
    if (activeFilters.tags && activeFilters.tags.length > 0) count += activeFilters.tags.length;
    return count;
  }, [activeFilters]);

  const activeVideoFiltersCount = useMemo(() => {
    let count = 0;
    if (videoFilters.categories && videoFilters.categories.length > 0) {
      count += videoFilters.categories.length;
    } else if (videoFilters.category) {
      count++;
    }
    if (videoFilters.durations && videoFilters.durations.length > 0) {
      count += videoFilters.durations.length;
    } else if (videoFilters.duration && videoFilters.duration !== 'any') {
      count++;
    }
    if (videoFilters.resolutions && videoFilters.resolutions.length > 0) {
      count += videoFilters.resolutions.length;
    } else if (videoFilters.resolution && videoFilters.resolution !== 'any') {
      count++;
    }
    if (videoFilters.addedDate && videoFilters.addedDate !== 'any_time') count++;
    return count;
  }, [videoFilters]);

  const activeCount = isVideoRoute ? activeVideoFiltersCount : activeImageFiltersCount;

  const colors: { name: DominantColor; label: string; bgClass: string; hex: string }[] = [
    { name: 'red', label: 'Red', bgClass: 'bg-[#e53935]', hex: '#e53935' },
    { name: 'orange', label: 'Orange', bgClass: 'bg-[#fb8c00]', hex: '#fb8c00' },
    { name: 'yellow', label: 'Yellow', bgClass: 'bg-[#fdd835]', hex: '#fdd835' },
    { name: 'green', label: 'Green', bgClass: 'bg-[#43a047]', hex: '#43a047' },
    { name: 'blue', label: 'Blue', bgClass: 'bg-[#1e88e5]', hex: '#1e88e5' },
    { name: 'neutral', label: 'Neutral', bgClass: 'bg-[#757575]', hex: '#757575' },
    { name: 'black', label: 'Black', bgClass: 'bg-[#212121]', hex: '#212121' }
  ];

  return (
    <aside className={`sidebar-shell w-[268px] shrink-0 h-full flex flex-col select-none text-[13px] border-r transition-colors ${
      isLight
        ? 'bg-[#faf8f5] border-[#e8e5df] text-[#121316]'
        : 'bg-[#080808] border-[#1a1a1a] text-white shadow-[18px_0_44px_rgba(0,0,0,0.4)]'
    }`}>
      {/* Brand Header */}
      <div className={`h-16 px-5 flex items-center justify-between border-b transition-colors ${
        isLight ? 'border-[#e8e5df] bg-white' : 'border-[#1a1a1a] bg-[#0a0a0a]'
      }`}>
        <NavLink
          to="/library"
          onClick={onCloseMobile}
          className="flex items-center gap-2.5 group"
        >
          <div className="w-8 h-8 rounded-xl bg-[#ff5500]/12 border border-[#ff5500]/30 flex items-center justify-center shadow-[0_0_18px_rgba(255,85,0,0.12)]">
            <img src="/branding/topk-logo.png" alt="TopK" className="w-5 h-5 object-contain" />
          </div>
          <div className="flex items-center gap-1.5">
            <span className={`font-semibold text-base tracking-tight ${
              isLight ? 'text-[#121316] group-hover:text-black' : 'text-white group-hover:text-white/90'
            }`}>TopK</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-[#ff5500]/15 text-[#ff5500] font-semibold border border-[#ff5500]/25">
              PRO
            </span>
          </div>
        </NavLink>

        {onCloseMobile && (
          <button type="button"
            onClick={onCloseMobile}
            className={`p-1 rounded-md lg:hidden cursor-pointer ${
              isLight ? 'text-[#717688] hover:text-[#121316]' : 'text-[#717688] hover:text-white'
            }`}
            aria-label="Close navigation"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Primary Navigation: Home, Collections, Favorites */}
      <nav className="p-3 space-y-1">
        <NavLink
          to={isVideoRoute ? '/video-library' : '/library'}
          onClick={onCloseMobile}
          className={({ isActive }) => {
            const isHomeActive = isActive || location.pathname === '/' || location.pathname.startsWith('/library') || location.pathname.startsWith('/video-library') || location.pathname.startsWith('/asset/');
            return `nav-item-link flex items-center gap-2.5 px-3 py-2 rounded-xl font-medium transition-all ${
              isHomeActive
                ? isLight
                  ? 'nav-item-active active relative bg-[#fff4ec] text-[#ff5500] border border-[#ffd7bd] font-semibold shadow-xs'
                  : 'nav-item-active active relative bg-[#141414] text-white border border-[#262626] shadow-[inset_3px_0_0_#ff5500,0_8px_22px_rgba(0,0,0,0.3)]'
                : isLight
                ? 'text-[#525866] hover:text-[#121316] hover:bg-[#f0ede8]'
                : 'text-[#a1a1aa] hover:text-white hover:bg-[#121212]'
            }`;
          }}
        >
          {({ isActive }) => {
            const isHomeActive = isActive || location.pathname === '/' || location.pathname.startsWith('/library') || location.pathname.startsWith('/video-library') || location.pathname.startsWith('/asset/');
            return (
              <>
                <Home
                  className={`w-4 h-4 shrink-0 ${isHomeActive ? (isLight ? 'text-[#ff5500]' : 'text-white') : 'text-[#717688]'}`}
                  style={isHomeActive ? { color: isLight ? '#ff5500' : '#ffffff' } : {}}
                />
                <span style={isHomeActive ? { color: isLight ? '#ff5500' : '#ffffff' } : {}}>Home</span>
              </>
            );
          }}
        </NavLink>

        <NavLink
          to="/collections"
          onClick={onCloseMobile}
          className={({ isActive }) =>
            `flex items-center gap-2.5 px-3 py-2 rounded-xl font-medium transition-all ${
              isActive
                ? isLight
                  ? 'relative bg-[#fff4ec] text-[#ff5500] border border-[#ffd7bd] font-semibold shadow-xs'
                  : 'relative bg-[#141414] text-white border border-[#262626] shadow-[inset_3px_0_0_#ff5500,0_8px_22px_rgba(0,0,0,0.3)]'
                : isLight
                ? 'text-[#525866] hover:text-[#121316] hover:bg-[#f0ede8]'
                : 'text-[#a1a1aa] hover:text-white hover:bg-[#121212]'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <Folder className={`w-4 h-4 ${isActive ? (isLight ? 'text-[#ff5500]' : 'text-white') : 'text-[#717688]'}`} />
              <span>Collections</span>
            </>
          )}
        </NavLink>

        <NavLink
          to="/favorites"
          onClick={onCloseMobile}
          className={({ isActive }) =>
            `flex items-center justify-between px-3 py-2 rounded-xl font-medium transition-all ${
              isActive
                ? isLight
                  ? 'relative bg-[#fff4ec] text-[#ff5500] border border-[#ffd7bd] font-semibold shadow-xs'
                  : 'relative bg-[#141414] text-white border border-[#262626] shadow-[inset_3px_0_0_#ff5500,0_8px_22px_rgba(0,0,0,0.3)]'
                : isLight
                ? 'text-[#525866] hover:text-[#121316] hover:bg-[#f0ede8]'
                : 'text-[#a1a1aa] hover:text-white hover:bg-[#121212]'
            }`
          }
        >
          <div className="flex items-center gap-2.5">
            <Heart className={`w-4 h-4 ${favouriteAssets.length > 0 ? 'text-red-500 fill-current' : 'text-[#717688]'}`} />
            <span>Favorites</span>
          </div>
          {favouriteAssets.length > 0 && (
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-red-500/15 text-red-500 font-semibold border border-red-500/25">
              {favouriteAssets.length}
            </span>
          )}
        </NavLink>
      </nav>

      {/* Filter Section: ONLY displayed when on Image or Video section */}
      {showFilters && (
        <>
          {/* Filters Header with Active Badge & Clear Action */}
          <div className={`pt-3 pb-2 px-4 flex items-center justify-between border-t ${
            isLight ? 'border-[#e8e5df]' : 'border-[#1a1a1a]'
          }`}>
            <div className={`flex items-center gap-2 font-semibold text-[12px] ${
              isLight ? 'text-[#121316]' : 'text-white'
            }`}>
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#ff5500]" />
              <span>{isVideoRoute ? 'Video Filters' : 'Asset Filters'}</span>
              {activeCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-[#ff5500]/15 text-[#ff5500] text-[10px] font-bold border border-[#ff5500]/30">
                  {activeCount}
                </span>
              )}
            </div>
            {activeCount > 0 && (
              <button
                type="button"
                onClick={isVideoRoute ? resetAllVideoFilters : resetAllFilters}
                className="sidebar-clear-btn text-[11.5px] font-semibold text-[#ff5500] hover:text-[#e04b00] dark:text-[#ff5500] dark:hover:text-[#ff772e] transition-colors cursor-pointer"
                title="Clear all selected filters"
              >
                Clear
              </button>
            )}
          </div>

      {/* Scrollable Filter Controls */}
      <div className="flex-1 overflow-y-auto px-4 pb-6 space-y-4 text-[12px]">
        {/* VIDEO FILTERS (When on /video-library) */}
        {isVideoRoute ? (
          <>
            {/* Video Category Accordion */}
            <div className={`pb-3 border-b ${isLight ? 'border-[#e8e5df]' : 'border-[#171717]'}`}>
              <button type="button"
                onClick={() => toggleSection('category')}
                className={`w-full flex items-center justify-between font-medium py-1 transition-colors cursor-pointer ${
                  isLight ? 'text-[#121316] hover:text-[#ff5500]' : 'text-[#9ea3b8] hover:text-white'
                }`}
              >
                <span>Category</span>
                {openSections.category ? <ChevronUp className="w-3.5 h-3.5 text-[#717688]" /> : <ChevronDown className="w-3.5 h-3.5 text-[#717688]" />}
              </button>

              {openSections.category && (
                <div className="mt-2 space-y-1.5">
                  {videoCategories.map(cat => {
                    const selectedCats = videoFilters.categories || (videoFilters.category ? [videoFilters.category] : []);
                    const isChecked = selectedCats.some(c => c.toLowerCase() === cat.toLowerCase());
                    const count = dynamicVideoCategoryCounts[cat] || 0;
                    return (
                      <label
                        key={cat}
                        className={`flex items-center justify-between group cursor-pointer py-0.5 transition-colors ${
                          isLight ? 'text-[#525866] hover:text-[#121316]' : 'text-[#717688] hover:text-[#9ea3b8]'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => {
                              const next = isChecked
                                ? selectedCats.filter(c => c.toLowerCase() !== cat.toLowerCase())
                                : [...selectedCats, cat];
                              setVideoFilter('categories', next);
                            }}
                            className={`w-3.5 h-3.5 rounded cursor-pointer transition-colors ${
                              isLight
                                ? 'border border-[#d0d4dc] bg-white checked:bg-[#ff5500] checked:border-[#ff5500] text-white focus:ring-0'
                                : 'border border-[#262626] bg-[#121212] checked:bg-[#ff5500] checked:border-[#ff5500] text-white focus:ring-0'
                            }`}
                          />
                          <span className={isChecked ? (isLight ? 'text-[#121316] font-semibold' : 'text-white font-medium') : ''}>{cat}</span>
                        </div>
                        <span className={`text-[11px] font-mono ${isLight ? 'text-[#717688]' : 'text-[#717688]'}`}>{count}</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Video Duration Accordion */}
            <div className={`pb-3 border-b ${isLight ? 'border-[#e8e5df]' : 'border-[#171717]'}`}>
              <button type="button"
                onClick={() => toggleSection('duration')}
                className={`w-full flex items-center justify-between font-medium py-1 transition-colors cursor-pointer ${
                  isLight ? 'text-[#121316] hover:text-[#ff5500]' : 'text-[#9ea3b8] hover:text-white'
                }`}
              >
                <span>Duration</span>
                {openSections.duration ? <ChevronUp className="w-3.5 h-3.5 text-[#717688]" /> : <ChevronDown className="w-3.5 h-3.5 text-[#717688]" />}
              </button>

              {openSections.duration && (
                <div className="mt-2 space-y-1.5">
                  {[
                    { label: '< 1 min', value: 'under_1_min' as const },
                    { label: '1–3 min', value: '1_to_3_min' as const },
                    { label: '> 3 min', value: 'over_3_min' as const }
                  ].map(opt => {
                    const selectedDurs = videoFilters.durations || (videoFilters.duration ? [videoFilters.duration] : []);
                    const isChecked = selectedDurs.includes(opt.value);
                    return (
                      <label
                        key={opt.value}
                        className={`flex items-center gap-2 group cursor-pointer py-0.5 transition-colors ${
                          isLight ? 'text-[#525866] hover:text-[#121316]' : 'text-[#717688] hover:text-[#9ea3b8]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {
                            const next = isChecked
                              ? selectedDurs.filter(d => d !== opt.value)
                              : [...selectedDurs, opt.value];
                            setVideoFilter('durations', next);
                          }}
                          className={`w-3.5 h-3.5 rounded cursor-pointer transition-colors ${
                            isLight
                              ? 'border border-[#d0d4dc] bg-white checked:bg-[#ff5500] checked:border-[#ff5500] text-white focus:ring-0'
                              : 'border border-[#262626] bg-[#121212] checked:bg-[#ff5500] checked:border-[#ff5500] text-white focus:ring-0'
                          }`}
                        />
                        <span className={isChecked ? (isLight ? 'text-[#121316] font-semibold' : 'text-white font-medium') : ''}>{opt.label}</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Video Resolution Accordion */}
            <div className={`pb-3 border-b ${isLight ? 'border-[#e8e5df]' : 'border-[#171717]'}`}>
              <button type="button"
                onClick={() => toggleSection('resolution')}
                className={`w-full flex items-center justify-between font-medium py-1 transition-colors cursor-pointer ${
                  isLight ? 'text-[#121316] hover:text-[#ff5500]' : 'text-[#9ea3b8] hover:text-white'
                }`}
              >
                <span>Resolution</span>
                {openSections.resolution ? <ChevronUp className="w-3.5 h-3.5 text-[#717688]" /> : <ChevronDown className="w-3.5 h-3.5 text-[#717688]" />}
              </button>

              {openSections.resolution && (
                <div className="mt-2 space-y-1.5">
                  {[
                    { label: '4K UHD (3840×2160)', value: '4k' as const },
                    { label: '1080p Full HD (1920×1080)', value: '1080p' as const }
                  ].map(opt => {
                    const selectedRes = videoFilters.resolutions || (videoFilters.resolution ? [videoFilters.resolution] : []);
                    const isChecked = selectedRes.includes(opt.value as any);
                    return (
                      <label
                        key={opt.value}
                        className={`flex items-center gap-2 group cursor-pointer py-0.5 transition-colors ${
                          isLight ? 'text-[#525866] hover:text-[#121316]' : 'text-[#717688] hover:text-[#9ea3b8]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {
                            const next = isChecked
                              ? selectedRes.filter(r => r !== opt.value)
                              : [...selectedRes, opt.value as any];
                            setVideoFilter('resolutions', next);
                          }}
                          className={`w-3.5 h-3.5 rounded cursor-pointer transition-colors ${
                            isLight
                              ? 'border border-[#d0d4dc] bg-white checked:bg-[#ff5500] checked:border-[#ff5500] text-white focus:ring-0'
                              : 'border border-[#262626] bg-[#121212] checked:bg-[#ff5500] checked:border-[#ff5500] text-white focus:ring-0'
                          }`}
                        />
                        <span className={isChecked ? (isLight ? 'text-[#121316] font-semibold' : 'text-white font-medium') : ''}>{opt.label}</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Video Added Date Accordion */}
            <div className="pb-2">
              <button type="button"
                onClick={() => toggleSection('added')}
                className={`w-full flex items-center justify-between font-medium py-1 transition-colors cursor-pointer ${
                  isLight ? 'text-[#121316] hover:text-[#ff5500]' : 'text-[#9ea3b8] hover:text-white'
                }`}
              >
                <span>Added Date</span>
                {openSections.added ? <ChevronUp className="w-3.5 h-3.5 text-[#717688]" /> : <ChevronDown className="w-3.5 h-3.5 text-[#717688]" />}
              </button>

              {openSections.added && (
                <div className="mt-2 space-y-1.5">
                  {[
                    { label: 'Today', value: 'today' },
                    { label: 'This week', value: 'this_week' },
                    { label: 'This month', value: 'this_month' },
                    { label: 'Any time', value: 'any_time' }
                  ].map(opt => {
                    const isSelected = (videoFilters.addedDate || 'any_time') === opt.value;
                    return (
                      <label
                        key={opt.value}
                        className={`flex items-center gap-2 group cursor-pointer py-0.5 transition-colors ${
                          isLight ? 'text-[#525866] hover:text-[#121316]' : 'text-[#717688] hover:text-[#9ea3b8]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="videoAddedDate"
                          checked={isSelected}
                          onChange={() => setVideoFilter('addedDate', opt.value as any)}
                          className={`w-3.5 h-3.5 cursor-pointer accent-[#ff5500] ${
                            isLight ? 'border-[#d0d4dc] bg-white text-[#ff5500] focus:ring-0' : 'border-[#262626] bg-[#121212] text-[#ff5500] focus:ring-0'
                          }`}
                        />
                        <span className={isSelected ? (isLight ? 'text-[#121316] font-semibold' : 'text-white font-medium') : ''}>{opt.label}</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        ) : (
          /* IMAGE FILTERS */
          <>
            {/* Category Accordion */}
            <div className={`pb-3 border-b ${isLight ? 'border-[#e8e5df]' : 'border-[#171717]'}`}>
              <button type="button"
                onClick={() => toggleSection('category')}
                className={`w-full flex items-center justify-between font-medium py-1 transition-colors cursor-pointer ${
                  isLight ? 'text-[#121316] hover:text-[#ff5500]' : 'text-[#9ea3b8] hover:text-white'
                }`}
              >
                <span>Category</span>
                {openSections.category ? <ChevronUp className="w-3.5 h-3.5 text-[#717688]" /> : <ChevronDown className="w-3.5 h-3.5 text-[#717688]" />}
              </button>

              {openSections.category && (
                <div className="mt-2 space-y-1.5">
                  {categories.map(cat => {
                    const selectedCats = activeFilters.categories || (activeFilters.category ? [activeFilters.category] : []);
                    const isChecked = selectedCats.some(c => c.toLowerCase() === cat.toLowerCase());
                    const count = dynamicCategoryCounts[cat] || 0;
                    return (
                      <label
                        key={cat}
                        className={`flex items-center justify-between group cursor-pointer py-0.5 transition-colors ${
                          isLight ? 'text-[#525866] hover:text-[#121316]' : 'text-[#717688] hover:text-[#9ea3b8]'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => {
                              const next = isChecked
                                ? selectedCats.filter(c => c.toLowerCase() !== cat.toLowerCase())
                                : [...selectedCats, cat];
                              setFilter('categories', next);
                            }}
                            className={`w-3.5 h-3.5 rounded cursor-pointer transition-colors ${
                              isLight
                                ? 'border border-[#d0d4dc] bg-white checked:bg-[#ff5500] checked:border-[#ff5500] text-white focus:ring-0'
                                : 'border border-[#262626] bg-[#121212] checked:bg-[#ff5500] checked:border-[#ff5500] text-white focus:ring-0'
                            }`}
                          />
                          <span className={isChecked ? (isLight ? 'text-[#121316] font-semibold' : 'text-white font-medium') : ''}>{cat}</span>
                        </div>
                        <span className={`text-[11px] font-mono ${isLight ? 'text-[#717688]' : 'text-[#717688]'}`}>{count}</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Orientation Accordion */}
            <div className={`pb-3 border-b ${isLight ? 'border-[#e8e5df]' : 'border-[#171717]'}`}>
              <button type="button"
                onClick={() => toggleSection('orientation')}
                className={`w-full flex items-center justify-between font-medium py-1 transition-colors cursor-pointer ${
                  isLight ? 'text-[#121316] hover:text-[#ff5500]' : 'text-[#9ea3b8] hover:text-white'
                }`}
              >
                <span>Orientation</span>
                {openSections.orientation ? <ChevronUp className="w-3.5 h-3.5 text-[#717688]" /> : <ChevronDown className="w-3.5 h-3.5 text-[#717688]" />}
              </button>

              {openSections.orientation && (
                <div className={`mt-2.5 flex items-center gap-1 p-0.5 rounded-xl border ${
                  isLight ? 'bg-[#f0ede8] border-[#e2ded7]' : 'bg-[#0e0e0e] border-[#1f1f1f]'
                }`}>
                  {(['any', 'landscape', 'portrait'] as Orientation[]).map(ori => {
                    const isActive = (activeFilters.orientation || 'any') === ori;
                    return (
                      <button type="button"
                        key={ori}
                        onClick={() => setFilter('orientation', ori)}
                        className={`flex-1 py-1 text-center text-[11px] rounded-lg capitalize transition-all font-medium cursor-pointer ${
                          isActive
                            ? isLight
                              ? 'bg-white text-[#121316] shadow-xs font-semibold border border-[#d0d4dc]'
                              : 'bg-[#181818] text-white shadow-xs font-semibold border border-[#2a2a2a]'
                            : isLight
                            ? 'text-[#525866] hover:text-[#121316]'
                            : 'text-[#717688] hover:text-white'
                        }`}
                      >
                        {ori}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Dominant Color Accordion */}
            <div className={`pb-3 border-b ${isLight ? 'border-[#e8e5df]' : 'border-[#171717]'}`}>
              <button type="button"
                onClick={() => toggleSection('color')}
                className={`w-full flex items-center justify-between font-medium py-1 transition-colors cursor-pointer ${
                  isLight ? 'text-[#121316] hover:text-[#ff5500]' : 'text-[#9ea3b8] hover:text-white'
                }`}
              >
                <span>Dominant Color</span>
                {openSections.color ? <ChevronUp className="w-3.5 h-3.5 text-[#717688]" /> : <ChevronDown className="w-3.5 h-3.5 text-[#717688]" />}
              </button>

              {openSections.color && (
                <div className="mt-2.5 flex flex-wrap gap-1.5 items-center">
                  {colors.map(c => {
                    const isSelected = activeFilters.dominantColor === c.name;
                    return (
                      <button type="button"
                        key={c.name}
                        onClick={() => setFilter('dominantColor', isSelected ? null : c.name)}
                        className={`w-6 h-6 rounded-lg transition-all cursor-pointer relative ${c.bgClass} ${
                          isSelected
                            ? isLight
                              ? 'ring-2 ring-[#121316] ring-offset-2 ring-offset-[#faf8f5] scale-110 shadow-md'
                              : 'ring-2 ring-white ring-offset-2 ring-offset-black scale-110 shadow-md'
                            : 'hover:scale-105 opacity-80 hover:opacity-100'
                        }`}
                        title={c.label}
                      />
                    );
                  })}
                </div>
              )}
            </div>

            {/* Added Date Accordion */}
            <div className="pb-2">
              <button type="button"
                onClick={() => toggleSection('added')}
                className={`w-full flex items-center justify-between font-medium py-1 transition-colors cursor-pointer ${
                  isLight ? 'text-[#121316] hover:text-[#ff5500]' : 'text-[#9ea3b8] hover:text-white'
                }`}
              >
                <span>Added Date</span>
                {openSections.added ? <ChevronUp className="w-3.5 h-3.5 text-[#717688]" /> : <ChevronDown className="w-3.5 h-3.5 text-[#717688]" />}
              </button>

              {openSections.added && (
                <div className="mt-2 space-y-1.5">
                  {[
                    { label: 'Last 7 days', value: 'last_7_days' },
                    { label: 'Last 30 days', value: 'last_30_days' },
                    { label: 'Any time', value: 'any_time' }
                  ].map(opt => {
                    const isSelected = (activeFilters.addedDate || 'any_time') === opt.value;
                    return (
                      <label
                        key={opt.value}
                        className={`flex items-center gap-2 group cursor-pointer py-0.5 transition-colors ${
                          isLight ? 'text-[#525866] hover:text-[#121316]' : 'text-[#717688] hover:text-[#9ea3b8]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="addedDate"
                          checked={isSelected}
                          onChange={() => setFilter('addedDate', opt.value as any)}
                          className={`w-3.5 h-3.5 cursor-pointer accent-[#ff5500] ${
                            isLight ? 'border-[#d0d4dc] bg-white text-[#ff5500] focus:ring-0' : 'border-[#262626] bg-[#121212] text-[#ff5500] focus:ring-0'
                          }`}
                        />
                        <span className={isSelected ? (isLight ? 'text-[#121316] font-semibold' : 'text-white font-medium') : ''}>{opt.label}</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
        </>
      )}
    </aside>
  );
};
