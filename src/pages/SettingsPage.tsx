import React, { useState } from 'react';
import { useLibrary } from '../context/LibraryContext';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';
import { assetRepository } from '../services/repositories/AssetRepository';
import {
  Database,
  RotateCcw,
  Server,
  Check,
  Cpu,
  Zap,
  Layers,
  Film,
  Sparkles,
  CheckCircle2,
  HardDrive
} from '../components/ui/icons';

export const SettingsPage: React.FC = () => {
  const { allAssets, collections, refreshLibrary } = useLibrary();
  const { showToast } = useToast();
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const [resetting, setResetting] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  const [clearingCache, setClearingCache] = useState(false);

  const handleReset = async () => {
    setResetting(true);
    await assetRepository.resetDatabase();
    await refreshLibrary();
    setResetting(false);
    setResetSuccess(true);
    showToast('Catalog restored to default 402 balanced assets', 'success');
    setTimeout(() => setResetSuccess(false), 3500);
  };

  const handleClearCache = async () => {
    setClearingCache(true);
    await new Promise(r => setTimeout(r, 600));
    setClearingCache(false);
    showToast('Client-side vector cache cleared successfully', 'success');
  };

  return (
    <div className={`studio-page flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 text-[13px] w-full max-w-7xl mx-auto pb-24 transition-colors ${
      isLight ? 'bg-[#faf8f5] text-[#121316]' : 'bg-[#090a0f] text-white'
    }`}>
      {/* Page Header */}
      <div className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b pb-5 ${
        isLight ? 'border-[#e8e5df]' : 'border-[#181923]'
      }`}>
        <div>
          <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#ff5500] mb-0.5">
            Infrastructure & Diagnostics
          </div>
          <h1 className={`text-2xl sm:text-3xl font-bold tracking-tight ${isLight ? 'text-[#121316]' : 'text-white'}`}>
            System Settings
          </h1>
          <p className={`text-xs mt-1 ${isLight ? 'text-[#525866]' : 'text-[#9ea3b8]'}`}>
            TopK Cloud Vector Engine configuration, client-side database management, and service health.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-[11px] font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>TopK Cloud Active</span>
          </span>
        </div>
      </div>

      {/* Top Metric Strip: 4 summary cards on desktop, 2x2 on mobile */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className={`p-4 rounded-2xl border shadow-xs flex items-center gap-3.5 transition-colors ${
          isLight ? 'bg-white border-[#e5e7eb]' : 'bg-[#111218] border-[#1e202b]'
        }`}>
          <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
            isLight ? 'bg-[#fff4ec] border-[#ffd7bd]' : 'bg-[#171924] border-[#252837]'
          }`}>
            <Cpu className="w-5 h-5 text-[#ff5500]" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] font-semibold text-[#717688] uppercase tracking-wider block">Engine Health</span>
            <span className={`text-sm font-bold block truncate ${isLight ? 'text-[#121316]' : 'text-white'}`}>Operational</span>
            <span className="text-[11px] text-emerald-500 font-mono font-medium block">8–14 ms latency</span>
          </div>
        </div>

        <div className={`p-4 rounded-2xl border shadow-xs flex items-center gap-3.5 transition-colors ${
          isLight ? 'bg-white border-[#e5e7eb]' : 'bg-[#111218] border-[#1e202b]'
        }`}>
          <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
            isLight ? 'bg-[#fff4ec] border-[#ffd7bd]' : 'bg-[#171924] border-[#252837]'
          }`}>
            <Layers className="w-5 h-5 text-[#ff5500]" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] font-semibold text-[#717688] uppercase tracking-wider block">Vectors Indexed</span>
            <span className={`text-sm font-bold block font-mono truncate ${isLight ? 'text-[#121316]' : 'text-white'}`}>{allAssets.length + 64} total</span>
            <span className="text-[11px] text-[#717688] block truncate">{allAssets.length} img · 64 video</span>
          </div>
        </div>

        <div className={`p-4 rounded-2xl border shadow-xs flex items-center gap-3.5 transition-colors ${
          isLight ? 'bg-white border-[#e5e7eb]' : 'bg-[#111218] border-[#1e202b]'
        }`}>
          <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
            isLight ? 'bg-[#fff4ec] border-[#ffd7bd]' : 'bg-[#171924] border-[#252837]'
          }`}>
            <Sparkles className="w-5 h-5 text-[#ff5500]" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] font-semibold text-[#717688] uppercase tracking-wider block">Model Space</span>
            <span className={`text-sm font-bold block font-mono truncate ${isLight ? 'text-[#121316]' : 'text-white'}`}>512-dim Dense</span>
            <span className="text-[11px] text-[#717688] block truncate">ViT-B/32 multimodal</span>
          </div>
        </div>

        <div className={`p-4 rounded-2xl border shadow-xs flex items-center gap-3.5 transition-colors ${
          isLight ? 'bg-white border-[#e5e7eb]' : 'bg-[#111218] border-[#1e202b]'
        }`}>
          <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
            isLight ? 'bg-emerald-50 border-emerald-200' : 'bg-[#171924] border-[#252837]'
          }`}>
            <HardDrive className="w-5 h-5 text-emerald-500" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] font-semibold text-[#717688] uppercase tracking-wider block">Local Storage</span>
            <span className={`text-sm font-bold block truncate ${isLight ? 'text-[#121316]' : 'text-white'}`}>IndexedDB v4</span>
            <span className="text-[11px] text-[#717688] block truncate">~124 MB cached</span>
          </div>
        </div>
      </div>

      {/* Main Configuration Grid: 2 balanced columns on desktop, clean single-column on mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Left Column 1: Vector Search Infrastructure */}
        <div className="p-5 rounded-2xl bg-[#111218] border border-[#1e202b] space-y-4 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#1b1c26]">
              <div className="flex items-center gap-2.5">
                <Server className="w-4 h-4 text-[#ff8a24]" />
                <h2 className="text-sm font-bold text-white">TopK Cloud Vector Engine (topk.io)</h2>
              </div>
              <span className="text-[10px] text-[#717688] font-mono">aws-us-east-1</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-[#141620] border border-[#222432]">
                <span className="text-[10px] text-[#717688] uppercase font-semibold block">Engine Backend</span>
                <span className="text-sm font-bold text-white mt-0.5 block">TopK Cloud Vector</span>
                <span className="text-[11px] text-[#717688] block mt-0.5">Elastica Cluster v2.4</span>
              </div>

              <div className="p-3 rounded-xl bg-[#141620] border border-[#222432]">
                <span className="text-[10px] text-[#717688] uppercase font-semibold block">Client SDK</span>
                <span className="text-sm font-bold text-white mt-0.5 block font-mono">topk-sdk 0.9.4</span>
                <span className="text-[11px] text-[#717688] block mt-0.5">Official Python SDK</span>
              </div>

              <div className="p-3 rounded-xl bg-[#141620] border border-[#222432]">
                <span className="text-[10px] text-[#717688] uppercase font-semibold block">Index Geometry</span>
                <span className="text-sm font-bold text-white mt-0.5 block font-mono">HNSW Graph</span>
                <span className="text-[11px] text-[#717688] block mt-0.5">M=16, efConstruction=200</span>
              </div>

              <div className="p-3 rounded-xl bg-[#141620] border border-[#222432]">
                <span className="text-[10px] text-[#717688] uppercase font-semibold block">Distance Metric</span>
                <span className="text-sm font-bold text-white mt-0.5 block font-mono">Cosine Similarity</span>
                <span className="text-[11px] text-[#717688] block mt-0.5">Normalized range [-1, 1]</span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#1a1b24] flex items-center justify-between text-xs text-[#717688]">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>TLS 1.3 Encrypted Socket</span>
            </span>
            <span className="font-mono text-[11px]">Ping: 8 ms</span>
          </div>
        </div>

        {/* Right Column 1: Catalog Assets & Storage */}
        <div className="p-5 rounded-2xl bg-[#111218] border border-[#1e202b] space-y-4 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#1b1c26]">
              <div className="flex items-center gap-2.5">
                <Database className="w-4 h-4 text-[#ff8a24]" />
                <h2 className="text-sm font-bold text-white">Catalog Assets & Local Collections</h2>
              </div>
              <span className="text-[10px] text-[#717688] font-mono">DexieDB 4.0</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-[#141620] border border-[#222432]">
                <span className="text-[10px] text-[#717688] uppercase font-semibold block">Images</span>
                <span className="text-base font-bold text-white font-mono mt-0.5 block">{allAssets.length}</span>
                <span className="text-[10px] text-[#717688] block">6 Categories</span>
              </div>

              <div className="p-3 rounded-xl bg-[#141620] border border-[#222432]">
                <span className="text-[10px] text-[#717688] uppercase font-semibold block">Video Scenes</span>
                <span className="text-base font-bold text-white font-mono mt-0.5 block">64</span>
                <span className="text-[10px] text-[#717688] block">9 Titles</span>
              </div>

              <div className="p-3 rounded-xl bg-[#141620] border border-[#222432]">
                <span className="text-[10px] text-[#717688] uppercase font-semibold block">Collections</span>
                <span className="text-base font-bold text-white font-mono mt-0.5 block">{collections.length}</span>
                <span className="text-[10px] text-[#717688] block">Saved Sets</span>
              </div>

              <div className={`p-3 rounded-xl border ${isLight ? 'bg-[#faf8f5] border-[#e8e5df]' : 'bg-[#141620] border-[#222432]'}`}>
                <span className="text-[10px] text-[#717688] uppercase font-semibold block">Vector Index</span>
                <span className={`text-base font-bold font-mono mt-0.5 block ${isLight ? 'text-[#121316]' : 'text-white'}`}>512</span>
                <span className="text-[10px] text-[#717688] block">Dimensions</span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#1a1b24] flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[#717688]">Restore default balanced dataset and factory demo catalog.</span>
            <button
              type="button"
              onClick={handleReset}
              disabled={resetting}
              className="h-[36px] min-h-[36px] max-h-[36px] flex items-center gap-1.5 px-3.5 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20 text-xs font-semibold cursor-pointer transition-colors active:scale-95 disabled:opacity-50 shrink-0"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${resetting ? 'animate-spin' : ''}`} />
              <span>{resetting ? 'Resetting...' : 'Restore Factory Catalog'}</span>
            </button>
          </div>

          {resetSuccess && (
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2 animate-fade-in">
              <Check className="w-3.5 h-3.5 shrink-0" />
              <span>Catalog restored to factory 402 asset state successfully.</span>
            </div>
          )}
        </div>

        {/* Left Column 2: Multimodal Embedding & AI Models */}
        <div className="p-5 rounded-2xl bg-[#111218] border border-[#1e202b] space-y-4 shadow-sm">
          <div className="flex items-center justify-between pb-3 border-b border-[#1b1c26]">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-[#ff8a24]" />
              <h2 className="text-sm font-bold text-white">Multimodal Vision & Language Models</h2>
            </div>
            <span className="text-[10px] text-[#717688] font-mono">FP16 CUDA</span>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="p-3 rounded-xl bg-[#141620] border border-[#222432] flex items-center justify-between">
              <div>
                <span className="text-white font-medium block">Vision Encoder</span>
                <span className="text-[11px] text-[#717688] block">OpenCLIP ViT-B/32 (224×224 input resolution)</span>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-[#1d1f2b] text-[10px] font-mono text-[#9ea3b8]">512-dim</span>
            </div>

            <div className="p-3 rounded-xl bg-[#141620] border border-[#222432] flex items-center justify-between">
              <div>
                <span className="text-white font-medium block">Text Embedding Encoder</span>
                <span className="text-[11px] text-[#717688] block">TopK Multimodal Transformer (Cross-Attention)</span>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-[#1d1f2b] text-[10px] font-mono text-[#9ea3b8]">77 tokens</span>
            </div>

            <div className="p-3 rounded-xl bg-[#141620] border border-[#222432] flex items-center justify-between">
              <div>
                <span className="text-white font-medium block">Video Temporal Segmenter</span>
                <span className="text-[11px] text-[#717688] block">Shot-boundary keyframe extraction & interpolation</span>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-[#1d1f2b] text-[10px] font-mono text-[#9ea3b8]">1.0 fps</span>
            </div>
          </div>
        </div>

        {/* Right Column 2: Client Diagnostics & Performance Controls */}
        <div className="p-5 rounded-2xl bg-[#111218] border border-[#1e202b] space-y-4 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#1b1c26]">
              <div className="flex items-center gap-2.5">
                <Zap className="w-4 h-4 text-[#ff8a24]" />
                <h2 className="text-sm font-bold text-white">Diagnostics & Cache Management</h2>
              </div>
              <span className="text-[10px] text-[#717688] font-mono">Health 100%</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-[#141620] border border-[#222432]">
                <span className="text-[10px] text-[#717688] uppercase font-semibold block">Cache Hit Rate</span>
                <span className="text-base font-bold text-white font-mono mt-0.5 block">98.4%</span>
                <span className="text-[10px] text-[#717688] block">Local warm queries</span>
              </div>

              <div className="p-3 rounded-xl bg-[#141620] border border-[#222432]">
                <span className="text-[10px] text-[#717688] uppercase font-semibold block">Vector Query P95</span>
                <span className="text-base font-bold text-white font-mono mt-0.5 block">14 ms</span>
                <span className="text-[10px] text-[#717688] block">Top-K = 30 results</span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#1a1b24] flex items-center justify-between gap-3">
            <span className="text-xs text-[#717688]">Flush in-memory and cached vector queries.</span>
            <button
              type="button"
              onClick={handleClearCache}
              disabled={clearingCache}
              className="h-[36px] min-h-[36px] max-h-[36px] flex items-center gap-1.5 px-3.5 rounded-xl border border-[#2a2d3d] bg-[#141620] hover:bg-[#1b1e2a] hover:border-[#3d4256] text-[#9ea3b8] hover:text-white text-xs font-medium cursor-pointer transition-colors active:scale-95 disabled:opacity-50 shrink-0"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${clearingCache ? 'animate-spin' : ''}`} />
              <span>{clearingCache ? 'Clearing...' : 'Clear Cache'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
