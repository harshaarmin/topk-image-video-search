import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Settings, CheckCircle2, User } from '../ui/icons';
import { useTheme } from '../../context/ThemeContext';

export const ProfileDropdown: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const isLight = theme === 'light';

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative shrink-0" ref={dropdownRef}>
      {/* Profile Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(prev => !prev)}
        className={`w-8 h-8 rounded-full border flex items-center justify-center text-[11px] font-bold transition-all cursor-pointer shadow-xs active:scale-95 relative ${
          isLight
            ? 'bg-white hover:bg-[#f5f3ef] border-[#e2e4ea] hover:border-[#ff5500]/60 text-[#121316]'
            : 'bg-[#181a24] hover:bg-[#202332] border-[#2c3144] hover:border-[#ff5500]/60 text-white'
        }`}
        title="Account & Settings (Signed in as Team Lead)"
        aria-label="Account & Settings"
        aria-expanded={isOpen}
      >
        <span>HS</span>
        {/* Subtle Online Presence Indicator */}
        <span className={`w-2 h-2 rounded-full bg-emerald-400 absolute -bottom-0.5 -right-0.5 border ${
          isLight ? 'border-white' : 'border-[#0b0c0e]'
        }`} />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className={`absolute right-0 mt-2 w-56 border rounded-2xl shadow-2xl py-1.5 z-[100] animate-fade-in text-[12px] divide-y ${
          isLight
            ? 'bg-white border-[#e2e4ea] divide-[#f0ede8] shadow-[0_16px_40px_rgba(0,0,0,0.1)]'
            : 'bg-[#111219] border-[#252837] divide-[#1e212d]'
        }`}>
          {/* User Profile Header */}
          <div className="px-3.5 py-2.5 flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl border font-bold text-xs flex items-center justify-center shrink-0 ${
              isLight
                ? 'bg-[#fff4ec] border-[#ffd7bd] text-[#ff5500]'
                : 'bg-gradient-to-br from-[#ff5500]/20 to-[#ff8a24]/10 border-[#ff5500]/30 text-[#ff8a24]'
            }`}>
              HS
            </div>
            <div className="min-w-0">
              <p className={`font-semibold text-[13px] truncate ${isLight ? 'text-[#121316]' : 'text-white'}`}>Harsha</p>
              <p className={`text-[11px] truncate flex items-center gap-1 ${isLight ? 'text-[#64748b]' : 'text-[#717688]'}`}>
                <span>Team Lead · Pro</span>
              </p>
            </div>
          </div>

          {/* Actions & Navigation */}
          <div className="py-1">
            <Link
              to="/settings"
              onClick={() => setIsOpen(false)}
              className={`flex items-center gap-2.5 px-3 py-2 transition-colors rounded-lg mx-1 cursor-pointer group ${
                isLight
                  ? 'text-[#525866] hover:text-[#121316] hover:bg-[#f5f3ef]'
                  : 'text-[#9ea3b8] hover:text-white hover:bg-[#1a1c27]'
              }`}
            >
              <div className={`p-1.5 rounded-md transition-colors ${
                isLight
                  ? 'bg-[#fff4ec] text-[#ff5500] group-hover:bg-[#ffe5d3]'
                  : 'bg-[#181922] text-[#ff8a24] group-hover:bg-[#ff5500]/20'
              }`}>
                <Settings className="w-3.5 h-3.5" />
              </div>
              <div className="flex-1">
                <span className={`font-medium block ${isLight ? 'text-[#121316]' : 'text-white'}`}>Settings</span>
                <span className={`text-[10px] block ${isLight ? 'text-[#64748b]' : 'text-[#717688]'}`}>Preferences & cloud catalog</span>
              </div>
            </Link>
          </div>

          {/* Footer Status */}
          <div className={`px-3.5 py-2 text-[10px] flex items-center justify-between ${isLight ? 'text-[#717688]' : 'text-[#717688]'}`}>
            <span>TopK Cloud v1.4</span>
            <span className={`inline-flex items-center gap-1 font-medium ${isLight ? 'text-emerald-600' : 'text-emerald-400'}`}>
              <CheckCircle2 className="w-3 h-3" />
              <span>Ready</span>
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
