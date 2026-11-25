import React, { useState, useMemo } from 'react';
import { useLibrary } from '../context/LibraryContext';
import { useToast } from '../context/ToastContext';
import { assetRepository } from '../services/repositories/AssetRepository';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Sparkles,
  Upload,
  Download,
  FolderPlus,
  Sliders,
  Trash2,
  ArrowRight,
  Clock,
  Activity,
  FileText,
  CheckCircle2,
  HardDrive
} from '../components/ui/icons';
import { ActivityType, ActivityItem } from '../types';

type FilterCategory = 'all' | 'ai' | 'search' | 'download' | 'collections';

export const ActivityPage: React.FC = () => {
  const { activity, executeAISearch, executeTraditionalSearch, refreshLibrary } = useLibrary();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [filter, setFilter] = useState<FilterCategory>('all');

  const handleClear = async () => {
    await assetRepository.clearActivity();
    await refreshLibrary();
    showToast('Activity history cleared', 'info');
  };

  const handleExportJSON = () => {
    if (activity.length === 0) {
      showToast('No activity history to export', 'info');
      return;
    }
    const blob = new Blob([JSON.stringify(activity, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `topk-audit-log-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Audit log exported as JSON', 'success');
  };

  const getActivityIcon = (type: ActivityType) => {
    switch (type) {
      case 'ai_query':
        return <Sparkles className="w-4 h-4 text-[#ff8a24]" />;
      case 'search':
        return <Search className="w-4 h-4 text-emerald-400" />;
      case 'upload':
        return <Upload className="w-4 h-4 text-purple-400" />;
      case 'download':
        return <Download className="w-4 h-4 text-amber-400" />;
      case 'collection_created':
      case 'collection_updated':
        return <FolderPlus className="w-4 h-4 text-sky-400" />;
      case 'refinement':
        return <Sliders className="w-4 h-4 text-pink-400" />;
      default:
        return <Clock className="w-4 h-4 text-[#717688]" />;
    }
  };

  const getTypeBadge = (type: ActivityType) => {
    switch (type) {
      case 'ai_query':
        return { label: 'AI RETRIEVAL', color: 'text-[#ff8a24] bg-[#ff8a24]/10 border-[#ff8a24]/30' };
      case 'search':
        return { label: 'VECTOR SEARCH', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' };
      case 'download':
        return { label: 'EXPORT', color: 'text-amber-400 bg-amber-500/10 border-amber-500/30' };
      case 'collection_created':
      case 'collection_updated':
        return { label: 'COLLECTION', color: 'text-sky-400 bg-sky-500/10 border-sky-500/30' };
      case 'upload':
        return { label: 'INGESTION', color: 'text-purple-400 bg-purple-500/10 border-purple-500/30' };
      default:
        return { label: 'EVENT', color: 'text-[#9ea3b8] bg-[#161822] border-[#262835]' };
    }
  };

  const handleRerun = (item: ActivityItem) => {
    if (item.metadata?.query) {
      if (item.type === 'ai_query') {
        executeAISearch(item.metadata.query);
      } else {
        executeTraditionalSearch(item.metadata.query);
      }
      navigate('/library');
    } else if (item.metadata?.collectionId) {
      navigate(`/collections/${item.metadata.collectionId}`);
    }
  };

  const handleQuickQuery = (query: string, isAI: boolean) => {
    if (isAI) {
      executeAISearch(query);
    } else {
      executeTraditionalSearch(query);
    }
    navigate('/library');
  };

  // Metrics computation
  const stats = useMemo(() => {
    const aiQueries = activity.filter(a => a.type === 'ai_query').length;
    const searches = activity.filter(a => a.type === 'search').length;
    const downloads = activity.filter(a => a.type === 'download').length;
    const collections = activity.filter(a => a.type === 'collection_created' || a.type === 'collection_updated').length;
    return {
      total: activity.length,
      aiQueries,
      searches,
      downloads,
      collections
    };
  }, [activity]);

  // Distinct recent queries
  const recentQueries = useMemo(() => {
    const seen = new Set<string>();
    const list: { query: string; isAI: boolean }[] = [];
    for (const item of activity) {
      const q = item.metadata?.query?.trim();
      if (q && !seen.has(q.toLowerCase())) {
        seen.add(q.toLowerCase());
        list.push({ query: q, isAI: item.type === 'ai_query' });
        if (list.length >= 6) break;
      }
    }
    return list;
  }, [activity]);

  // Filtered items
  const filteredActivity = useMemo(() => {
    if (filter === 'ai') return activity.filter(a => a.type === 'ai_query');
    if (filter === 'search') return activity.filter(a => a.type === 'search');
    if (filter === 'download') return activity.filter(a => a.type === 'download');
    if (filter === 'collections') return activity.filter(a => a.type === 'collection_created' || a.type === 'collection_updated');
    return activity;
  }, [activity, filter]);

  return (
    <div className="studio-page flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 text-[13px] w-full max-w-7xl mx-auto bg-[#090a0f] pb-24">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#181923] pb-5">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#ff8a24] mb-0.5">
            System Audit & Telemetry
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">Activity & Audit Log</h1>
          <p className="text-xs text-[#9ea3b8] mt-1">
            Real-time chronological timeline of visual retrieval queries, uploads, collections, and downloads.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
          <button
            type="button"
            onClick={handleExportJSON}
            className="h-[36px] min-h-[36px] max-h-[36px] flex items-center gap-1.5 px-3.5 rounded-xl border border-[#2b2d39] bg-[#141620] hover:bg-[#1b1e2a] hover:border-[#3d4256] text-xs font-semibold text-[#9ea3b8] hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>

          {activity.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              className="h-[36px] min-h-[36px] max-h-[36px] flex items-center gap-1.5 px-3.5 rounded-xl border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 text-xs font-semibold text-red-400 transition-colors cursor-pointer shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear History</span>
            </button>
          )}
        </div>
      </div>

      {/* Top Metric Strip: 4 summary cards on desktop, 2x2 on mobile */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-[#111218] border border-[#1e202b] shadow-sm flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#171924] border border-[#252837] flex items-center justify-center shrink-0">
            <Activity className="w-5 h-5 text-[#ff8a24]" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] font-semibold text-[#717688] uppercase tracking-wider block">Total Events</span>
            <span className="text-base font-bold text-white block font-mono truncate">{stats.total}</span>
            <span className="text-[11px] text-[#717688] block truncate">Logged session entries</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#111218] border border-[#1e202b] shadow-sm flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#171924] border border-[#252837] flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-[#ff8a24]" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] font-semibold text-[#717688] uppercase tracking-wider block">AI Retrievals</span>
            <span className="text-base font-bold text-white block font-mono truncate">{stats.aiQueries}</span>
            <span className="text-[11px] text-[#717688] block truncate">Multimodal TopK queries</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#111218] border border-[#1e202b] shadow-sm flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#171924] border border-[#252837] flex items-center justify-center shrink-0">
            <Search className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] font-semibold text-[#717688] uppercase tracking-wider block">Keyword Searches</span>
            <span className="text-base font-bold text-white block font-mono truncate">{stats.searches}</span>
            <span className="text-[11px] text-[#717688] block truncate">Metadata match scans</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#111218] border border-[#1e202b] shadow-sm flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#171924] border border-[#252837] flex items-center justify-center shrink-0">
            <Download className="w-5 h-5 text-amber-400" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] font-semibold text-[#717688] uppercase tracking-wider block">Asset Downloads</span>
            <span className="text-base font-bold text-white block font-mono truncate">{stats.downloads}</span>
            <span className="text-[11px] text-[#717688] block truncate">ZIP & single asset exports</span>
          </div>
        </div>
      </div>

      {/* Filter Chips Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer ${
            filter === 'all'
              ? 'bg-[#1e212d] text-white border border-[#383d52] shadow-xs'
              : 'bg-[#111218] text-[#717688] hover:text-[#9ea3b8] border border-[#1e202b]'
          }`}
        >
          All Events ({stats.total})
        </button>

        <button
          type="button"
          onClick={() => setFilter('ai')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer ${
            filter === 'ai'
              ? 'bg-[#1e212d] text-white border border-[#383d52] shadow-xs'
              : 'bg-[#111218] text-[#717688] hover:text-[#9ea3b8] border border-[#1e202b]'
          }`}
        >
          AI Searches ({stats.aiQueries})
        </button>

        <button
          type="button"
          onClick={() => setFilter('search')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer ${
            filter === 'search'
              ? 'bg-[#1e212d] text-white border border-[#383d52] shadow-xs'
              : 'bg-[#111218] text-[#717688] hover:text-[#9ea3b8] border border-[#1e202b]'
          }`}
        >
          Keyword Searches ({stats.searches})
        </button>

        <button
          type="button"
          onClick={() => setFilter('download')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer ${
            filter === 'download'
              ? 'bg-[#1e212d] text-white border border-[#383d52] shadow-xs'
              : 'bg-[#111218] text-[#717688] hover:text-[#9ea3b8] border border-[#1e202b]'
          }`}
        >
          Downloads ({stats.downloads})
        </button>

        <button
          type="button"
          onClick={() => setFilter('collections')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer ${
            filter === 'collections'
              ? 'bg-[#1e212d] text-white border border-[#383d52] shadow-xs'
              : 'bg-[#111218] text-[#717688] hover:text-[#9ea3b8] border border-[#1e202b]'
          }`}
        >
          Collections ({stats.collections})
        </button>
      </div>

      {/* Main 2-Column Responsive Dashboard Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Timeline list (8 cols on desktop) */}
        <div className="lg:col-span-8 space-y-3">
          {filteredActivity.length === 0 ? (
            <div className="p-12 text-center text-[#717688] rounded-2xl bg-[#111218] border border-[#1e202b]">
              <Clock className="w-10 h-10 mx-auto mb-3 opacity-30 text-[#717688]" />
              <p className="text-sm font-semibold text-white">No activity in this view</p>
              <p className="text-xs mt-1 text-[#717688]">
                {filter === 'all'
                  ? 'Queries, refinements, uploads, and downloads will appear here automatically.'
                  : `No ${filter} events recorded yet. Select 'All Events' to view full timeline.`}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredActivity.map(item => {
                const badge = getTypeBadge(item.type);
                const dateObj = new Date(item.timestamp);
                const timeString = isNaN(dateObj.getTime())
                  ? item.timestamp
                  : dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                const dateString = isNaN(dateObj.getTime())
                  ? ''
                  : dateObj.toLocaleDateString([], { month: 'short', day: 'numeric' });

                return (
                  <div
                    key={item.id}
                    className="p-4 rounded-2xl bg-[#111218] border border-[#1e202b] hover:border-[#2f3240] transition-colors flex flex-col sm:flex-row sm:items-start justify-between gap-3 group"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className="p-2 rounded-xl bg-[#161822] border border-[#262835] shrink-0 mt-0.5 shadow-xs">
                        {getActivityIcon(item.type)}
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border tracking-wider ${badge.color}`}>
                            {badge.label}
                          </span>
                          <span className="font-semibold text-white text-xs truncate max-w-[280px] sm:max-w-[360px]">
                            {item.title}
                          </span>
                          <span className="text-[10px] text-[#717688] font-mono shrink-0">
                            {dateString} {timeString}
                          </span>
                        </div>

                        <p className="text-xs text-[#9ea3b8] mt-1.5 leading-relaxed break-words">
                          {item.description}
                        </p>

                        {/* Metadata Details */}
                        {item.metadata?.query && (
                          <div className="mt-2.5 flex items-center gap-2 flex-wrap">
                            <span className="text-[10px] text-[#717688] uppercase font-mono tracking-wider">
                              Target Query:
                            </span>
                            <span className="px-2.5 py-0.5 rounded-lg bg-[#161822] border border-[#262835] text-xs font-mono text-white">
                              "{item.metadata.query}"
                            </span>
                            {item.matchCount !== undefined && (
                              <span className="text-[11px] text-[#717688] font-mono">
                                ({item.matchCount} items retrieved)
                              </span>
                            )}
                          </div>
                        )}

                        {item.metadata?.assetIds && item.metadata.assetIds.length > 0 && (
                          <div className="mt-2 flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded-lg bg-[#161822] border border-[#262835] text-[11px] text-[#717688]">
                              {item.metadata.assetIds.length} assets included
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {(item.metadata?.query || item.metadata?.collectionId) && (
                      <button
                        type="button"
                        onClick={() => handleRerun(item)}
                        className="self-start sm:self-center h-[36px] min-h-[36px] max-h-[36px] px-3.5 rounded-xl bg-[#161822] hover:bg-[#202230] border border-[#262835] text-xs font-semibold text-[#9ea3b8] hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                      >
                        <span>Re-run</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Telemetry & Shortcuts sidebar (4 cols on desktop) */}
        <div className="lg:col-span-4 space-y-4">
          {/* Card 1: Activity Telemetry Breakdown */}
          <div className="p-5 rounded-2xl bg-[#111218] border border-[#1e202b] space-y-3.5 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-[#1b1c26]">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#ff8a24]" />
                <h2 className="text-sm font-bold text-white">Event Telemetry</h2>
              </div>
              <span className="text-[10px] text-[#717688] font-mono">Session Live</span>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between text-[#9ea3b8] mb-1">
                  <span>AI Semantic Queries</span>
                  <span className="font-mono text-white">
                    {stats.total > 0 ? Math.round((stats.aiQueries / stats.total) * 100) : 0}%
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[#171924] overflow-hidden">
                  <div
                    className="h-full bg-[#ff8a24] rounded-full transition-all"
                    style={{ width: `${stats.total > 0 ? (stats.aiQueries / stats.total) * 100 : 0}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[#9ea3b8] mb-1">
                  <span>Keyword Searches</span>
                  <span className="font-mono text-white">
                    {stats.total > 0 ? Math.round((stats.searches / stats.total) * 100) : 0}%
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[#171924] overflow-hidden">
                  <div
                    className="h-full bg-emerald-400 rounded-full transition-all"
                    style={{ width: `${stats.total > 0 ? (stats.searches / stats.total) * 100 : 0}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[#9ea3b8] mb-1">
                  <span>Downloads & Exports</span>
                  <span className="font-mono text-white">
                    {stats.total > 0 ? Math.round((stats.downloads / stats.total) * 100) : 0}%
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[#171924] overflow-hidden">
                  <div
                    className="h-full bg-amber-400 rounded-full transition-all"
                    style={{ width: `${stats.total > 0 ? (stats.downloads / stats.total) * 100 : 0}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[#9ea3b8] mb-1">
                  <span>Collections & Organizes</span>
                  <span className="font-mono text-white">
                    {stats.total > 0 ? Math.round((stats.collections / stats.total) * 100) : 0}%
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[#171924] overflow-hidden">
                  <div
                    className="h-full bg-sky-400 rounded-full transition-all"
                    style={{ width: `${stats.total > 0 ? (stats.collections / stats.total) * 100 : 0}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Frequent & Recent Query Shortcuts */}
          <div className="p-5 rounded-2xl bg-[#111218] border border-[#1e202b] space-y-3.5 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-[#1b1c26]">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#ff8a24]" />
                <h2 className="text-sm font-bold text-white">Recent Query Shortcuts</h2>
              </div>
              <span className="text-[10px] text-[#717688]">Click to Re-run</span>
            </div>

            {recentQueries.length === 0 ? (
              <p className="text-xs text-[#717688] py-2">
                Run AI searches or keyword lookups to generate one-click replay shortcuts.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {recentQueries.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleQuickQuery(item.query, item.isAI)}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#161822] hover:bg-[#202230] border border-[#262835] hover:border-[#383d52] text-xs text-[#9ea3b8] hover:text-white transition-colors cursor-pointer group text-left"
                  >
                    {item.isAI ? (
                      <Sparkles className="w-3 h-3 text-[#ff8a24] shrink-0" />
                    ) : (
                      <Search className="w-3 h-3 text-emerald-400 shrink-0" />
                    )}
                    <span className="truncate max-w-[180px]">{item.query}</span>
                    <ArrowRight className="w-3 h-3 text-[#717688] group-hover:text-white shrink-0 ml-0.5" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Card 3: Audit Compliance & Local Isolation */}
          <div className="p-5 rounded-2xl bg-[#111218] border border-[#1e202b] space-y-3.5 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-[#1b1c26]">
              <div className="flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-emerald-400" />
                <h2 className="text-sm font-bold text-white">Privacy & Retention</h2>
              </div>
              <span className="text-[10px] text-emerald-400 font-mono">100% Local</span>
            </div>

            <div className="space-y-2 text-xs text-[#9ea3b8]">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" />
                <span>Zero telemetry or audit queries transmitted to external servers.</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" />
                <span>Client-side storage in indexed browser Dexie database.</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" />
                <span>Retains up to 500 latest entries with instant JSON export.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
