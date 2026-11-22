import React, { useState } from 'react';
import { useLibrary } from '../context/LibraryContext';
import { assetRepository } from '../services/repositories/AssetRepository';
import { Database, RotateCcw, Shield, Server, Check, Info } from 'lucide-react';
import { DEMO_CONFIG } from '../data/demoConfig';

export const SettingsPage: React.FC = () => {
  const { allAssets, collections, activity, refreshLibrary } = useLibrary();
  const [resetting, setResetting] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  const handleReset = async () => {
    if (confirm('Reset demo database to its clean factory seed state?')) {
      setResetting(true);
      await assetRepository.resetDatabase();
      await refreshLibrary();
      setResetting(false);
      setResetSuccess(true);
      setTimeout(() => setResetSuccess(false), 3000);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-6 text-[13px] max-w-4xl">
      {/* Header */}
      <div className="border-b border-[#181920] pb-4">
        <h1 className="text-2xl font-semibold tracking-tight text-white">System Settings</h1>
        <p className="text-xs text-[#8e929e] mt-1">
          Local client-side database management, retrieval configuration and production integration options.
        </p>
      </div>

      {/* Storage & Database Stats */}
      <div className="p-4 rounded-xl bg-[#131418] border border-[#22242c] space-y-3">
        <div className="flex items-center gap-2 text-white font-medium text-xs">
          <Database className="w-4 h-4 text-sky-400" />
          <span>Local IndexedDB Storage</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-[#181922] border border-[#252733]">
            <span className="text-[10px] text-[#696d7c] uppercase block">Indexed Assets</span>
            <span className="text-lg font-bold text-white">{allAssets.length}</span>
            <span className="text-[10px] text-[#696d7c] block mt-0.5">Local High-Res</span>
          </div>

          <div className="p-3 rounded-lg bg-[#181922] border border-[#252733]">
            <span className="text-[10px] text-[#696d7c] uppercase block">Simulated Index</span>
            <span className="text-lg font-bold text-white">{DEMO_CONFIG.simulatedTotalIndexedAssets.toLocaleString()}</span>
            <span className="text-[10px] text-[#696d7c] block mt-0.5">TopK Production Metric</span>
          </div>

          <div className="p-3 rounded-lg bg-[#181922] border border-[#252733]">
            <span className="text-[10px] text-[#696d7c] uppercase block">Collections</span>
            <span className="text-lg font-bold text-white">{collections.length}</span>
            <span className="text-[10px] text-[#696d7c] block mt-0.5">Organized sets</span>
          </div>

          <div className="p-3 rounded-lg bg-[#181922] border border-[#252733]">
            <span className="text-[10px] text-[#696d7c] uppercase block">Activity Events</span>
            <span className="text-lg font-bold text-white">{activity.length}</span>
            <span className="text-[10px] text-[#696d7c] block mt-0.5">Logged interactions</span>
          </div>
        </div>

        <div className="pt-2 flex items-center justify-between">
          <div className="text-xs text-[#7e8292]">
            Restore default seed images, demo queries, and sample collections.
          </div>
          <button
            onClick={handleReset}
            disabled={resetting}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20 text-xs font-medium cursor-pointer transition-colors"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${resetting ? 'animate-spin' : ''}`} />
            <span>{resetting ? 'Resetting...' : 'Reset Demo Database'}</span>
          </button>
        </div>

        {resetSuccess && (
          <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
            <Check className="w-4 h-4" />
            <span>Database restored to initial factory seed state successfully.</span>
          </div>
        )}
      </div>

      {/* Production TopK API Provider Readiness */}
      <div className="p-4 rounded-xl bg-[#131418] border border-[#22242c] space-y-3">
        <div className="flex items-center gap-2 text-white font-medium text-xs">
          <Server className="w-4 h-4 text-purple-400" />
          <span>TopK Search Provider Integration (Production Ready)</span>
        </div>

        <p className="text-xs text-[#8e929e] leading-relaxed">
          The application frontend is architected with clean separation between UI components and search providers via the <code>SearchProvider</code> and <code>AssetRepository</code> contracts.
        </p>

        <div className="space-y-3 pt-1">
          <div>
            <label className="text-[11px] text-[#717584] block font-medium mb-1">
              TopK Endpoint URL (Optional Backend)
            </label>
            <input
              type="text"
              readOnly
              value="https://api.topk.io/v1/collections/visual-library/search"
              className="w-full bg-[#181920] border border-[#2b2d39] rounded-lg px-3 py-2 text-xs text-[#9ea2b0] font-mono select-all focus:outline-none"
            />
          </div>

          <div>
            <label className="text-[11px] text-[#717584] block font-medium mb-1">
              TopK API Key (Frontend Simulation Mode Active)
            </label>
            <input
              type="password"
              readOnly
              value="topk_live_demo_local_simulation_key_active"
              className="w-full bg-[#181920] border border-[#2b2d39] rounded-lg px-3 py-2 text-xs text-[#9ea2b0] font-mono select-all focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-start gap-2 p-3 rounded-lg bg-[#181922] border border-[#242633] text-[11px] text-[#8e929e]">
          <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
          <span>
            To connect to a live TopK server, implement <code>TopKApiSearchProvider</code> implementing the <code>SearchProvider</code> interface in <code>src/services/search/</code>.
          </span>
        </div>
      </div>
    </div>
  );
};
