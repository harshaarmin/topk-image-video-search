import React, { useState } from 'react';
import { useLibrary } from '../context/LibraryContext';
import { useToast } from '../context/ToastContext';
import { assetRepository } from '../services/repositories/AssetRepository';
import { Database, RotateCcw, Server, Check, Cpu, Zap } from '../components/ui/icons';
import { DEMO_CONFIG } from '../data/demoConfig';

export const SettingsPage: React.FC = () => {
  const { allAssets, collections, activity, refreshLibrary } = useLibrary();
  const { showToast } = useToast();
  const [resetting, setResetting] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  const handleReset = async () => {
    setResetting(true);
    await assetRepository.resetDatabase();
    await refreshLibrary();
    setResetting(false);
    setResetSuccess(true);
    showToast('Catalog restored to default 402 balanced assets', 'success');
    setTimeout(() => setResetSuccess(false), 3000);
  };

  return (
    <div className="studio-page flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-6 text-[13px] max-w-4xl bg-[#090a0f] pb-24">
      {/* Header */}
      <div className="border-b border-[#181923] pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-white">System Settings</h1>
        <p className="text-xs text-[#7e8292] mt-1">
          TopK Cloud Vector Engine configuration, client-side database management, and service health.
        </p>
      </div>

      {/* TopK Cloud Status Card */}
      <div className="p-5 rounded-2xl bg-[#111218] border border-[#1e202b] space-y-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 text-white font-semibold text-xs">
            <Cpu className="w-4 h-4 text-[#ff8a24]" />
            <span>TopK Cloud Vector Engine (topk.io)</span>
          </div>
          <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>CONNECTED</span>
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-[#141620] border border-[#222432]">
            <span className="text-[10px] text-[#696d7c] uppercase font-semibold block">Engine</span>
            <span className="text-sm font-bold text-white mt-0.5 block">TopK Cloud</span>
            <span className="text-[10px] text-[#555868] block mt-0.5">Vector Search</span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#141620] border border-[#222432]">
            <span className="text-[10px] text-[#696d7c] uppercase font-semibold block">Region</span>
            <span className="text-sm font-bold text-white mt-0.5 block font-mono">aws-us-east-1</span>
            <span className="text-[10px] text-[#555868] block mt-0.5">Elastica Cluster</span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#141620] border border-[#222432]">
            <span className="text-[10px] text-[#696d7c] uppercase font-semibold block">SDK</span>
            <span className="text-sm font-bold text-white mt-0.5 block font-mono">topk-sdk</span>
            <span className="text-[10px] text-[#555868] block mt-0.5">Official Python</span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#141620] border border-[#222432]">
            <span className="text-[10px] text-[#696d7c] uppercase font-semibold block">Dimensions</span>
            <span className="text-sm font-bold text-white mt-0.5 block font-mono">512-dim</span>
            <span className="text-[10px] text-[#555868] block mt-0.5">Latent Vectors</span>
          </div>
        </div>
      </div>

      {/* Storage & Database Stats */}
      <div className="p-5 rounded-2xl bg-[#111218] border border-[#1e202b] space-y-4 shadow-sm">
        <div className="flex items-center gap-2 text-white font-semibold text-xs">
          <Database className="w-4 h-4 text-[#ff8a24]" />
          <span>Catalog Assets & Collections</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-[#141620] border border-[#222432]">
            <span className="text-[10px] text-[#696d7c] uppercase font-semibold block">Images Indexed</span>
            <span className="text-lg font-bold text-white font-mono">{allAssets.length}</span>
            <span className="text-[10px] text-[#555868] block mt-0.5">6 Balanced Categories</span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#141620] border border-[#222432]">
            <span className="text-[10px] text-[#696d7c] uppercase font-semibold block">Video Scenes</span>
            <span className="text-lg font-bold text-white font-mono">64</span>
            <span className="text-[10px] text-[#555868] block mt-0.5">Across 9 Titles</span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#141620] border border-[#222432]">
            <span className="text-[10px] text-[#696d7c] uppercase font-semibold block">Collections</span>
            <span className="text-lg font-bold text-white font-mono">{collections.length}</span>
            <span className="text-[10px] text-[#555868] block mt-0.5">Active Sets</span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#141620] border border-[#222432]">
            <span className="text-[10px] text-[#696d7c] uppercase font-semibold block">Activity Audit</span>
            <span className="text-lg font-bold text-white font-mono">{activity.length}</span>
            <span className="text-[10px] text-[#555868] block mt-0.5">Logged Events</span>
          </div>
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#181a24]">
          <div className="text-xs text-[#7e8292]">
            Restore default 402 balanced images and sample collections.
          </div>
          <button type="button"
            onClick={handleReset}
            disabled={resetting}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20 text-xs font-semibold cursor-pointer transition-colors active:scale-95"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${resetting ? 'animate-spin' : ''}`} />
            <span>{resetting ? 'Resetting...' : 'Restore Factory Catalog'}</span>
          </button>
        </div>

        {resetSuccess && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
            <Check className="w-4 h-4" />
            <span>Catalog restored to factory 402 asset state successfully.</span>
          </div>
        )}
      </div>
    </div>
  );
};
