import React from 'react';
import { useLocation } from 'react-router-dom';
import { X } from '../ui/icons';
import { useLibrary } from '../../context/LibraryContext';
import { useVideoLibrary } from '../../context/VideoLibraryContext';
import { useTheme } from '../../context/ThemeContext';
import { DominantColor, Orientation } from '../../types';
import { VideoDurationFilter, VideoResolutionFilter } from '../../types/video';

interface MobileFilterSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

const VIDEO_CATEGORIES = ['All', 'Product', 'Lifestyle', 'Campaign', 'Interview', 'B-roll'];
const VIDEO_DURATIONS: { label: string; val: VideoDurationFilter | 'any' }[] = [
  { label: 'All Durations', val: 'any' },
  { label: '< 1 min', val: 'under_1_min' },
  { label: '1–3 min', val: '1_to_3_min' },
  { label: '> 3 min', val: 'over_3_min' }
];
const VIDEO_RESOLUTIONS: { label: string; val: VideoResolutionFilter | 'any' }[] = [
  { label: 'All Resolutions', val: 'any' },
  { label: '1080p', val: '1080p' },
  { label: '4K', val: '4K' },
  { label: '720p', val: '720p' }
];

export const MobileFilterSheet: React.FC<MobileFilterSheetProps> = ({ isOpen, onClose }) => {
  const location = useLocation();
  const isVideoRoute = location.pathname.startsWith('/video-library');
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const {
    activeFilters: imageFilters,
    setFilter: setImageFilter,
    resetAllFilters: resetImageFilters,
    activeFilterChips,
    removeFilterChip
  } = useLibrary();

  const {
    activeFilters: videoFilters,
    setFilter: setVideoFilter,
    resetAllFilters: resetVideoFilters
  } = useVideoLibrary();

  if (!isOpen) return null;

  const handleReset = () => {
    if (isVideoRoute) {
      resetVideoFilters();
    } else {
      resetImageFilters();
    }
  };

  const categoryCounts = {
    Footwear: 42,
    Apparel: 318,
    Accessories: 204,
    Lifestyle: 236,
    Campaign: 200
  };

  const colors: { name: DominantColor; bgClass: string }[] = [
    { name: 'red', bgClass: 'bg-[#e53935]' },
    { name: 'orange', bgClass: 'bg-[#fb8c00]' },
    { name: 'yellow', bgClass: 'bg-[#fdd835]' },
    { name: 'green', bgClass: 'bg-[#43a047]' },
    { name: 'blue', bgClass: 'bg-[#1e88e5]' },
    { name: 'neutral', bgClass: 'bg-[#757575]' },
    { name: 'black', bgClass: 'bg-[#212121]' }
  ];

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/75 backdrop-blur-xs">
      <div className="flex-1" onClick={onClose} />

      <div className={`w-full max-h-[80vh] border-t rounded-t-2xl flex flex-col shadow-2xl overflow-hidden pb-safe transition-colors ${
        isLight ? 'bg-white border-[#e2e4ea] text-[#121316]' : 'bg-[#0e0f12] border-[#22242d] text-white'
      }`}>
        {/* Drag handle */}
        <div className="w-full pt-2.5 pb-1 flex justify-center">
          <div className={`w-10 h-1 rounded-full ${isLight ? 'bg-[#d0d4dc]' : 'bg-[#2e313d]'}`} />
        </div>

        {/* Header */}
        <div className={`px-4 py-3 border-b flex items-center justify-between ${
          isLight ? 'border-[#e8e5df]' : 'border-[#181920]'
        }`}>
          <h2 className={`font-semibold text-[14px] ${isLight ? 'text-[#121316]' : 'text-white'}`}>
            {isVideoRoute ? 'Video Filters' : 'Filters'}
          </h2>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleReset}
              className={`text-xs cursor-pointer ${isLight ? 'text-[#717688] hover:text-[#ff5500]' : 'text-[#717688] hover:text-white'}`}
            >
              Reset all
            </button>
            <button
              type="button"
              onClick={onClose}
              className={`p-1.5 rounded-full cursor-pointer ${
                isLight ? 'bg-[#f4f2ee] text-[#525866] hover:text-[#121316]' : 'bg-[#181922] text-[#717688] hover:text-white'
              }`}
              aria-label="Close filters"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-[13px]">
          {/* Active Selections Summary at top of popup */}
          {!isVideoRoute && activeFilterChips.length > 0 && (
            <div className={`p-3 rounded-xl border space-y-2 ${
              isLight ? 'bg-[#faf8f5] border-[#e8e5df]' : 'bg-[#141620] border-[#26293a]'
            }`}>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#717688] uppercase tracking-wider">
                  Selected Filters ({activeFilterChips.length})
                </span>
                <button
                  type="button"
                  onClick={resetImageFilters}
                  className="text-[11px] text-red-500 hover:text-red-400 font-medium cursor-pointer"
                >
                  Clear all
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {activeFilterChips.map(chip => (
                  <span
                    key={chip.id}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium shadow-xs ${
                      isLight ? 'bg-white border-[#e2e4ea] text-[#121316]' : 'bg-[#1e212d] border-[#383d52] text-white'
                    }`}
                  >
                    <span>{chip.label}</span>
                    <button
                      type="button"
                      onClick={() => removeFilterChip(chip.label)}
                      className="text-[#717688] hover:text-[#ff5500] cursor-pointer ml-0.5 inline-flex items-center"
                      title={`Remove ${chip.label}`}
                    >
                      <X className="w-3 h-3 stroke-[1.75]" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          {isVideoRoute ? (
            <>
              {/* Video Category Filter */}
              <div>
                <div className={`font-medium mb-2 text-xs ${isLight ? 'text-[#121316]' : 'text-white'}`}>Category</div>
                <div className="flex flex-wrap gap-1.5">
                  {VIDEO_CATEGORIES.map(cat => {
                    const isSelected =
                      cat === 'All'
                        ? !videoFilters.category || videoFilters.category === 'all'
                        : videoFilters.category?.toLowerCase() === cat.toLowerCase();

                    return (
                      <button
                        type="button"
                        key={cat}
                        onClick={() => setVideoFilter('category', cat === 'All' ? null : cat)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                          isSelected
                            ? isLight
                              ? 'bg-[#121316] text-white font-semibold shadow-xs'
                              : 'bg-white text-black font-semibold shadow-xs'
                            : isLight
                            ? 'bg-[#f4f2ee] border border-[#e2e4ea] text-[#525866] hover:text-[#121316]'
                            : 'bg-[#14151a] border border-[#232532] text-[#717688] hover:text-white'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Video Duration Filter */}
              <div>
                <div className={`font-medium mb-2 text-xs ${isLight ? 'text-[#121316]' : 'text-white'}`}>Duration</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {VIDEO_DURATIONS.map(d => {
                    const isSelected =
                      (d.val === 'any' && !videoFilters.duration) ||
                      videoFilters.duration === d.val;

                    return (
                      <button
                        type="button"
                        key={d.val}
                        onClick={() => setVideoFilter('duration', d.val === 'any' ? null : d.val)}
                        className={`px-3 py-2 rounded-xl text-xs font-medium text-center transition-all cursor-pointer ${
                          isSelected
                            ? isLight
                              ? 'bg-[#fff4ec] border border-[#ffd7bd] text-[#ff5500] font-semibold'
                              : 'bg-[#1c1d27] border border-[#ff8a24]/60 text-[#ff8a24] font-semibold'
                            : isLight
                            ? 'bg-[#f8f6f2] border border-[#e2e4ea] text-[#525866] hover:text-[#121316]'
                            : 'bg-[#14151a] border border-[#232532] text-[#717688] hover:text-white'
                        }`}
                      >
                        {d.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Video Resolution Filter */}
              <div>
                <div className={`font-medium mb-2 text-xs ${isLight ? 'text-[#121316]' : 'text-white'}`}>Resolution</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {VIDEO_RESOLUTIONS.map(r => {
                    const isSelected =
                      (r.val === 'any' && !videoFilters.resolution) ||
                      videoFilters.resolution === r.val;

                    return (
                      <button
                        type="button"
                        key={r.val}
                        onClick={() => setVideoFilter('resolution', r.val === 'any' ? null : r.val)}
                        className={`px-3 py-2 rounded-xl text-xs font-medium text-center transition-all cursor-pointer ${
                          isSelected
                            ? isLight
                              ? 'bg-[#fff4ec] border border-[#ffd7bd] text-[#ff5500] font-semibold'
                              : 'bg-[#1c1d27] border border-[#ff8a24]/60 text-[#ff8a24] font-semibold'
                            : isLight
                            ? 'bg-[#f8f6f2] border border-[#e2e4ea] text-[#525866] hover:text-[#121316]'
                            : 'bg-[#14151a] border border-[#232532] text-[#717688] hover:text-white'
                        }`}
                      >
                        {r.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Image Category */}
              <div>
                <div className={`font-medium mb-2 text-xs ${isLight ? 'text-[#121316]' : 'text-white'}`}>Category</div>
                <div className="space-y-2">
                  {(Object.keys(categoryCounts) as (keyof typeof categoryCounts)[]).map(cat => {
                    const selectedCats = imageFilters.categories || (imageFilters.category ? [imageFilters.category] : []);
                    const isChecked = selectedCats.some(c => c.toLowerCase() === cat.toLowerCase());
                    return (
                      <label key={cat} className={`flex items-center justify-between cursor-pointer ${isLight ? 'text-[#525866] hover:text-[#121316]' : 'text-[#717688] hover:text-[#9ea3b8]'}`}>
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => {
                              const next = isChecked
                                ? selectedCats.filter(c => c.toLowerCase() !== cat.toLowerCase())
                                : [...selectedCats, cat];
                              setImageFilter('categories', next);
                              setImageFilter('category', next.length === 1 ? next[0] : null);
                            }}
                            className={`w-4 h-4 rounded cursor-pointer ${
                              isLight
                                ? 'border-[#d0d4dc] bg-white checked:bg-[#ff5500] checked:border-[#ff5500] text-white focus:ring-0'
                                : 'border-[#323540] bg-[#14151a] checked:bg-[#ff5500] checked:border-[#ff5500] text-white focus:ring-0'
                            }`}
                          />
                          <span className={isChecked ? (isLight ? 'text-[#121316] font-semibold' : 'text-white font-medium') : ''}>{cat}</span>
                        </div>
                        <span className={`text-xs ${isLight ? 'text-[#717688]' : 'text-[#717688]'}`}>{categoryCounts[cat]}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Image Orientation */}
              <div>
                <div className={`font-medium mb-2 text-xs ${isLight ? 'text-[#121316]' : 'text-white'}`}>Orientation</div>
                <div className={`flex items-center gap-1 p-1 rounded-lg border ${isLight ? 'bg-[#f0ede8] border-[#e2ded7]' : 'bg-[#131418] border-[#20222a]'}`}>
                  {(['any', 'landscape', 'portrait'] as Orientation[]).map(ori => (
                    <button
                      type="button"
                      key={ori}
                      onClick={() => setImageFilter('orientation', ori)}
                      className={`flex-1 py-1.5 text-center text-xs rounded-md capitalize font-medium cursor-pointer transition-colors ${
                        (imageFilters.orientation || 'any') === ori
                          ? isLight
                            ? 'bg-white text-[#121316] shadow-xs font-semibold'
                            : 'bg-white text-black'
                          : isLight
                          ? 'text-[#525866] hover:text-[#121316]'
                          : 'text-[#717688]'
                      }`}
                    >
                      {ori}
                    </button>
                  ))}
                </div>
              </div>

              {/* Image Dominant Color */}
              <div>
                <div className={`font-medium mb-2 text-xs ${isLight ? 'text-[#121316]' : 'text-white'}`}>Dominant color</div>
                <div className="flex flex-wrap gap-2 items-center">
                  {colors.map(c => {
                    const isSelected = imageFilters.dominantColor === c.name;
                    return (
                      <button
                        type="button"
                        key={c.name}
                        onClick={() => setImageFilter('dominantColor', isSelected ? null : c.name)}
                        className={`w-7 h-7 rounded-md ${c.bgClass} cursor-pointer transition-all ${
                          isSelected
                            ? isLight
                              ? 'ring-2 ring-[#121316] ring-offset-2 ring-offset-white scale-110 shadow-md'
                              : 'ring-2 ring-white ring-offset-2 ring-offset-[#0e0f12]'
                            : ''
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer Button */}
        <div className={`p-4 border-t ${isLight ? 'border-[#e8e5df] bg-[#faf8f5]' : 'border-[#181920] bg-[#0c0d10]'}`}>
          <button
            type="button"
            onClick={onClose}
            className={`w-full h-[36px] min-h-[36px] max-h-[36px] flex items-center justify-center rounded-xl font-semibold text-xs shadow-xs transition-colors cursor-pointer ${
              isLight
                ? 'bg-[#121316] text-white hover:bg-black'
                : 'bg-white text-black hover:bg-neutral-200'
            }`}
          >
            Apply Filters
          </button>
        </div>
      </div>
    </div>
  );
};
