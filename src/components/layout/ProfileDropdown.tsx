import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Settings, Zap, CheckCircle2, User } from '../ui/icons';

export const ProfileDropdown: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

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
        className="w-8 h-8 rounded-full bg-[#181a24] hover:bg-[#202332] border border-[#2c3144] hover:border-[#ff5500]/60 flex items-center justify-center text-[11px] font-bold text-white transition-all cursor-pointer shadow-xs active:scale-95 relative"
        title="Account & Settings (Signed in as Team Lead)"
        aria-label="Account & Settings"
        aria-expanded={isOpen}
      >
        <span>HS</span>
        {/* Subtle Online Presence Indicator */}
        <span className="w-2 h-2 rounded-full bg-emerald-400 absolute -bottom-0.5 -right-0.5 border border-[#0b0c0e]" />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 bg-[#111219] border border-[#252837] rounded-2xl shadow-2xl py-1.5 z-[100] animate-fade-in text-[12px] divide-y divide-[#1e212d]">
          {/* User Profile Header */}
          <div className="px-3.5 py-2.5 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#ff5500]/20 to-[#ff8a24]/10 border border-[#ff5500]/30 text-[#ff8a24] font-bold text-xs flex items-center justify-center shrink-0">
              HS
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-white text-[13px] truncate">Harsha</p>
              <p className="text-[11px] text-[#717688] truncate flex items-center gap-1">
                <span>Team Lead · Pro</span>
              </p>
            </div>
          </div>

          {/* Actions & Navigation */}
          <div className="py-1">
            <Link
              to="/settings"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 text-[#9ea3b8] hover:text-white hover:bg-[#1a1c27] transition-colors rounded-lg mx-1 cursor-pointer group"
            >
              <div className="p-1 rounded-md bg-[#181922] text-[#ff8a24] group-hover:bg-[#ff5500]/20 transition-colors">
                <Settings className="w-3.5 h-3.5" />
              </div>
              <div className="flex-1">
                <span className="font-medium text-white block">Settings</span>
                <span className="text-[10px] text-[#717688] block">Preferences & cloud catalog</span>
              </div>
            </Link>

            <Link
              to="/activity"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 text-[#9ea3b8] hover:text-white hover:bg-[#1a1c27] transition-colors rounded-lg mx-1 cursor-pointer group"
            >
              <div className="p-1 rounded-md bg-[#181922] text-[#717688] group-hover:text-white group-hover:bg-[#202330] transition-colors">
                <Zap className="w-3.5 h-3.5" />
              </div>
              <div className="flex-1">
                <span className="font-medium text-white block">Audit Activity</span>
                <span className="text-[10px] text-[#717688] block">Query telemetry & logs</span>
              </div>
            </Link>
          </div>

          {/* Footer Status */}
          <div className="px-3.5 py-2 text-[10px] text-[#717688] flex items-center justify-between">
            <span>TopK Cloud v1.4</span>
            <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
              <CheckCircle2 className="w-3 h-3" />
              <span>Ready</span>
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
