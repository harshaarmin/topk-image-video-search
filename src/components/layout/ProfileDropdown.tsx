import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Settings, Zap, Folder, Heart, User, Check, ChevronRight } from '../ui/icons';

interface ProfileDropdownProps {
  align?: 'left' | 'right';
  size?: 'sm' | 'md';
}

export const ProfileDropdown: React.FC<ProfileDropdownProps> = ({
  align = 'right',
  size = 'md'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const sizeClasses = size === 'sm' ? 'w-8 h-8 text-[11px]' : 'w-8 h-8 sm:w-9 sm:h-9 text-[12px]';

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`${sizeClasses} rounded-full bg-gradient-to-tr from-[#1b1c24] to-[#252837] border border-[#33374c] hover:border-[#ff5500]/60 flex items-center justify-center font-bold text-white transition-all cursor-pointer shadow-xs active:scale-95 select-none shrink-0 focus-visible:ring-2 focus-visible:ring-[#ff5500]`}
        title="Account & Settings (HS)"
        aria-label="Account Profile and Settings"
        aria-expanded={isOpen}
      >
        <span>HS</span>
      </button>

      {isOpen && (
        <div
          className={`absolute ${align === 'right' ? 'right-0' : 'left-0'} mt-2 w-64 bg-[#111219] border border-[#27293a] rounded-2xl shadow-2xl py-2 z-[200] animate-fade-in text-[12px] text-[#9ea3b8] divide-y divide-[#1d202d]`}
        >
          {/* User Header Profile Info */}
          <div className="px-3.5 py-2.5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#ff5500]/20 to-[#ff8a24]/30 border border-[#ff5500]/40 flex items-center justify-center text-[#ff8a24] font-bold text-xs shrink-0">
                HS
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-white truncate text-[13px]">Harsha</span>
                  <span className="px-1.5 py-0.2 rounded-md bg-[#ff5500]/20 text-[#ff8a24] text-[9px] font-bold border border-[#ff5500]/30">
                    PRO
                  </span>
                </div>
                <p className="text-[11px] text-[#717688] truncate">harsha@topk.io</p>
              </div>
            </div>
          </div>

          {/* Primary Navigation / Settings Action */}
          <div className="py-1">
            <Link
              to="/settings"
              onClick={() => setIsOpen(false)}
              className="flex items-center justify-between px-3.5 py-2 hover:bg-[#191b26] text-white hover:text-white transition-colors group cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 rounded-lg bg-[#181a24] text-[#717688] group-hover:text-[#ff8a24] group-hover:bg-[#ff5500]/10 transition-colors">
                  <Settings className="w-3.5 h-3.5" />
                </div>
                <div>
                  <span className="font-medium text-[12px] block">Settings</span>
                  <span className="text-[10px] text-[#717688] block">Configuration & engine</span>
                </div>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-[#717688] group-hover:text-white group-hover:translate-x-0.5 transition-all" />
            </Link>
          </div>

          {/* Quick Links */}
          <div className="py-1">
            <Link
              to="/collections"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2.5 px-3.5 py-2 hover:bg-[#191b26] text-[#9ea3b8] hover:text-white transition-colors"
            >
              <Folder className="w-3.5 h-3.5 text-[#717688]" />
              <span>Collections</span>
            </Link>
            <Link
              to="/favorites"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2.5 px-3.5 py-2 hover:bg-[#191b26] text-[#9ea3b8] hover:text-white transition-colors"
            >
              <Heart className="w-3.5 h-3.5 text-[#717688]" />
              <span>Favorites</span>
            </Link>
            <Link
              to="/activity"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2.5 px-3.5 py-2 hover:bg-[#191b26] text-[#9ea3b8] hover:text-white transition-colors"
            >
              <Zap className="w-3.5 h-3.5 text-[#717688]" />
              <span>Activity Log</span>
            </Link>
          </div>

          {/* Status Footer */}
          <div className="px-3.5 py-2 text-[10px] text-[#717688] flex items-center justify-between">
            <span>TopK Cloud Neural Engine</span>
            <span className="inline-flex items-center gap-1 text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Online
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
