import React, { useState, useMemo } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Image as ImageIcon,
  Film,
  Folder,
  Heart,
  Zap,
  Settings,
  ChevronDown,
  ChevronUp,
  X
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { DominantColor, Orientation } from '../../types';

interface SidebarProps {
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onCloseMobile }) => {
  const {
    activeFilters,
    setFilter,
    resetAllFilters,
    allAssets,
    favouriteAssets
  } = useLibrary();

  // Accordion open/close states
  const [openSections, setOpenSections] = useState({
    category: true,
    orientation: true,
    color: true,
    added: true
  });

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const categories = ['Footwear', 'Apparel', 'Accessories', 'Lifestyle', 'Portraits', 'Architecture'];

  // Dynamically compute category counts from loaded assets
  const dynamicCategoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const cat of categories) {
      counts[cat] = allAssets.filter(a => a.category.toLowerCase() === cat.toLowerCase()).length;
    }
    return counts;
  }, [allAssets]);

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
    <aside className="w-60 shrink-0 bg-[#0a0b0d] border-r border-[#1a1b20] h-full flex flex-col select-none text-[13px]">
      {/* Brand Header */}
      <div className="h-14 px-4 flex items-center justify-between border-b border-[#16171c]">
        <NavLink
          to="/library"
          onClick={onCloseMobile}
          className="flex items-center gap-2 group"
        >
          {/* TopK Logo Icon */}
          <img
            src="/branding/topk-logo.png"
            alt="TopK"
            className="w-5 h-5 object-contain"
          />
          <span className="font-semibold text-base tracking-tight text-white group-hover:text-white/90">TopK</span>
        </NavLink>

        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            className="p-1 rounded-md text-[#787c8b] hover:text-white lg:hidden cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Primary Navigation */}
      <nav className="p-3 space-y-0.5">
        <NavLink
          to="/library"
          onClick={onCloseMobile}
          className={({ isActive }) =>
            `flex items-center gap-2.5 px-3 py-2 rounded-lg font-medium transition-colors ${
              isActive
                ? 'bg-[#181920] text-white'
                : 'text-[#8e929e] hover:text-white hover:bg-[#131418]'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <ImageIcon className={`w-4 h-4 ${isActive ? 'text-[#FF8A24]' : 'text-white'}`} />
              <span>Image Library</span>
            </>
          )}
        </NavLink>

        <a
          href="http://localhost:3002/video-library"
          onClick={onCloseMobile}
          className="flex items-center justify-between px-3 py-2 rounded-lg font-medium transition-colors text-[#8e929e] hover:text-white hover:bg-[#131418]"
          title="Switch to TopK Video Library (localhost:3002)"
        >
          <div className="flex items-center gap-2.5">
            <Film className="w-4 h-4 text-white" />
            <span>Video Library</span>
          </div>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-[#FF8A24]/15 border border-[#FF8A24]/30 text-[#FF8A24] font-bold">
            AI
          </span>
        </a>

        <NavLink
          to="/collections"
          onClick={onCloseMobile}
          className={({ isActive }) =>
            `flex items-center gap-2.5 px-3 py-2 rounded-lg font-medium transition-colors ${
              isActive
                ? 'bg-[#181920] text-white'
                : 'text-[#8e929e] hover:text-white hover:bg-[#131418]'
            }`
          }
        >
          <Folder className="w-4 h-4" />
          <span>Collections</span>
        </NavLink>

        <NavLink
          to="/favorites"
          onClick={onCloseMobile}
          className={({ isActive }) =>
            `flex items-center justify-between px-3 py-2 rounded-lg font-medium transition-colors ${
              isActive
                ? 'bg-[#181920] text-white'
                : 'text-[#8e929e] hover:text-white hover:bg-[#131418]'
            }`
          }
        >
          <div className="flex items-center gap-2.5">
            <Heart className={`w-4 h-4 ${favouriteAssets.length > 0 ? 'text-red-500 fill-current' : 'text-[#8e929e]'}`} />
            <span>Favorites</span>
          </div>
          {favouriteAssets.length > 0 && (
            <span className="text-[11px] px-1.5 py-0.2 rounded-full bg-red-500/20 text-red-400 font-semibold">
              {favouriteAssets.length}
            </span>
          )}
        </NavLink>

        <NavLink
          to="/activity"
          onClick={onCloseMobile}
          className={({ isActive }) =>
            `flex items-center gap-2.5 px-3 py-2 rounded-lg font-medium transition-colors ${
              isActive
                ? 'bg-[#181920] text-white'
                : 'text-[#8e929e] hover:text-white hover:bg-[#131418]'
            }`
          }
        >
          <Zap className="w-4 h-4" />
          <span>Activity</span>
        </NavLink>

        <NavLink
          to="/settings"
          onClick={onCloseMobile}
          className={({ isActive }) =>
            `flex items-center gap-2.5 px-3 py-2 rounded-lg font-medium transition-colors ${
              isActive
                ? 'bg-[#181920] text-white'
                : 'text-[#8e929e] hover:text-white hover:bg-[#131418]'
            }`
          }
        >
          <Settings className="w-4 h-4" />
          <span>Settings</span>
        </NavLink>
      </nav>

      {/* Filters Section Header */}
      <div className="pt-3 pb-2 px-4 flex items-center justify-between border-t border-[#16171c]">
        <div className="flex items-center gap-2 font-medium text-white text-[12px]">
          <svg className="w-3.5 h-3.5 text-[#8e929e]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
          </svg>
          <span>Filters</span>
        </div>
        <button
          onClick={resetAllFilters}
          className="text-[11px] text-[#717684] hover:text-white transition-colors cursor-pointer"
        >
          Reset
        </button>
      </div>

      {/* Scrollable Filter Controls */}
      <div className="flex-1 overflow-y-auto px-4 pb-6 space-y-4 text-[12px]">
        {/* Category Accordion */}
        <div className="border-b border-[#16171c] pb-3">
          <button
            onClick={() => toggleSection('category')}
            className="w-full flex items-center justify-between text-[#d6d8df] font-medium py-1 hover:text-white cursor-pointer"
          >
            <span>Category</span>
            {openSections.category ? <ChevronUp className="w-3.5 h-3.5 text-[#6c707d]" /> : <ChevronDown className="w-3.5 h-3.5 text-[#6c707d]" />}
          </button>

          {openSections.category && (
            <div className="mt-2 space-y-1.5">
              {categories.map(cat => {
                const isChecked = activeFilters.category?.toLowerCase() === cat.toLowerCase();
                const count = dynamicCategoryCounts[cat] || 0;
                return (
                  <label
                    key={cat}
                    className="flex items-center justify-between group cursor-pointer text-[#8e929e] hover:text-[#d6d8df] py-0.5"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {
                          setFilter('category', isChecked ? null : cat);
                        }}
                        className="w-3.5 h-3.5 rounded border border-[#323540] bg-[#14151a] checked:bg-white checked:border-white focus:ring-0 text-black cursor-pointer"
                      />
                      <span className={isChecked ? 'text-white font-medium' : ''}>{cat}</span>
                    </div>
                    <span className="text-[11px] text-[#555866]">{count}</span>
                  </label>
                );
              })}
            </div>
          )}
        </div>

        {/* Orientation Accordion */}
        <div className="border-b border-[#16171c] pb-3">
          <button
            onClick={() => toggleSection('orientation')}
            className="w-full flex items-center justify-between text-[#d6d8df] font-medium py-1 hover:text-white cursor-pointer"
          >
            <span>Orientation</span>
            {openSections.orientation ? <ChevronUp className="w-3.5 h-3.5 text-[#6c707d]" /> : <ChevronDown className="w-3.5 h-3.5 text-[#6c707d]" />}
          </button>

          {openSections.orientation && (
            <div className="mt-2.5 flex items-center gap-1 bg-[#131418] p-0.5 rounded-lg border border-[#20222a]">
              {(['any', 'landscape', 'portrait'] as Orientation[]).map(ori => {
                const isActive = (activeFilters.orientation || 'any') === ori;
                return (
                  <button
                    key={ori}
                    onClick={() => setFilter('orientation', ori)}
                    className={`flex-1 py-1 text-center text-[11px] rounded-md capitalize transition-colors font-medium cursor-pointer ${
                      isActive
                        ? 'bg-white text-black shadow-xs font-semibold'
                        : 'text-[#8e929e] hover:text-white'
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
        <div className="border-b border-[#16171c] pb-3">
          <button
            onClick={() => toggleSection('color')}
            className="w-full flex items-center justify-between text-[#d6d8df] font-medium py-1 hover:text-white cursor-pointer"
          >
            <span>Dominant color</span>
            {openSections.color ? <ChevronUp className="w-3.5 h-3.5 text-[#6c707d]" /> : <ChevronDown className="w-3.5 h-3.5 text-[#6c707d]" />}
          </button>

          {openSections.color && (
            <div className="mt-2.5 flex flex-wrap gap-1.5 items-center">
              {colors.map(c => {
                const isSelected = activeFilters.dominantColor === c.name;
                return (
                  <button
                    key={c.name}
                    onClick={() => setFilter('dominantColor', isSelected ? null : c.name)}
                    className={`w-6 h-6 rounded-md transition-all cursor-pointer relative ${c.bgClass} ${
                      isSelected ? 'ring-2 ring-white ring-offset-2 ring-offset-[#0a0b0d] scale-110 shadow-md' : 'hover:scale-105 opacity-85 hover:opacity-100'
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
          <button
            onClick={() => toggleSection('added')}
            className="w-full flex items-center justify-between text-[#d6d8df] font-medium py-1 hover:text-white cursor-pointer"
          >
            <span>Added</span>
            {openSections.added ? <ChevronUp className="w-3.5 h-3.5 text-[#6c707d]" /> : <ChevronDown className="w-3.5 h-3.5 text-[#6c707d]" />}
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
                    className="flex items-center gap-2 group cursor-pointer text-[#8e929e] hover:text-[#d6d8df] py-0.5"
                  >
                    <input
                      type="radio"
                      name="addedDate"
                      checked={isSelected}
                      onChange={() => setFilter('addedDate', opt.value as any)}
                      className="w-3.5 h-3.5 border-[#323540] bg-[#14151a] text-white focus:ring-0 cursor-pointer"
                    />
                    <span className={isSelected ? 'text-white font-medium' : ''}>{opt.label}</span>
                  </label>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
