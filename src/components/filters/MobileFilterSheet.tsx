import React from 'react';
import { X, ChevronDown, ChevronUp } from '../ui/icons';
import { useLibrary } from '../../context/LibraryContext';
import { DominantColor, Orientation } from '../../types';

interface MobileFilterSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileFilterSheet: React.FC<MobileFilterSheetProps> = ({ isOpen, onClose }) => {
  const { activeFilters, setFilter, resetAllFilters } = useLibrary();

  if (!isOpen) return null;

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

      <div className="w-full max-h-[80vh] bg-[#0e0f12] border-t border-[#22242d] rounded-t-2xl flex flex-col shadow-2xl overflow-hidden pb-safe">
        {/* Drag handle */}
        <div className="w-full pt-2.5 pb-1 flex justify-center">
          <div className="w-10 h-1 bg-[#2e313d] rounded-full" />
        </div>

        {/* Header */}
        <div className="px-4 py-3 border-b border-[#181920] flex items-center justify-between">
          <h2 className="font-semibold text-white text-[14px]">Filters</h2>
          <div className="flex items-center gap-3">
            <button type="button"
              onClick={resetAllFilters}
              className="text-xs text-[#717684] hover:text-white"
            >
              Reset all
            </button>
            <button type="button"
              onClick={onClose}
              className="p-1.5 rounded-full bg-[#181922] text-[#8e929e] hover:text-white"
              aria-label="Close filters"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-[13px]">
          {/* Category */}
          <div>
            <div className="font-medium text-white mb-2 text-xs">Category</div>
            <div className="space-y-2">
              {(Object.keys(categoryCounts) as (keyof typeof categoryCounts)[]).map(cat => {
                const isChecked = activeFilters.category === cat;
                return (
                  <label key={cat} className="flex items-center justify-between text-[#8e929e]">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => setFilter('category', isChecked ? null : cat)}
                        className="w-4 h-4 rounded border-[#323540] bg-[#14151a] checked:bg-white checked:border-white text-black"
                      />
                      <span className={isChecked ? 'text-white font-medium' : ''}>{cat}</span>
                    </div>
                    <span className="text-xs text-[#555866]">{categoryCounts[cat]}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Orientation */}
          <div>
            <div className="font-medium text-white mb-2 text-xs">Orientation</div>
            <div className="flex items-center gap-1 bg-[#131418] p-1 rounded-lg border border-[#20222a]">
              {(['any', 'landscape', 'portrait'] as Orientation[]).map(ori => (
                <button type="button"
                  key={ori}
                  onClick={() => setFilter('orientation', ori)}
                  className={`flex-1 py-1.5 text-center text-xs rounded-md capitalize font-medium ${
                    (activeFilters.orientation || 'any') === ori
                      ? 'bg-white text-black'
                      : 'text-[#8e929e]'
                  }`}
                >
                  {ori}
                </button>
              ))}
            </div>
          </div>

          {/* Dominant Color */}
          <div>
            <div className="font-medium text-white mb-2 text-xs">Dominant color</div>
            <div className="flex flex-wrap gap-2 items-center">
              {colors.map(c => {
                const isSelected = activeFilters.dominantColor === c.name;
                return (
                  <button type="button"
                    key={c.name}
                    onClick={() => setFilter('dominantColor', isSelected ? null : c.name)}
                    className={`w-7 h-7 rounded-md ${c.bgClass} ${
                      isSelected ? 'ring-2 ring-white ring-offset-2 ring-offset-[#0e0f12]' : ''
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Button */}
        <div className="p-4 border-t border-[#181920] bg-[#0c0d10]">
          <button type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-white text-black font-semibold text-xs shadow-xs"
          >
            Apply Filters
          </button>
        </div>
      </div>
    </div>
  );
};
