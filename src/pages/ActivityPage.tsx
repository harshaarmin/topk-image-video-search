import React from 'react';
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
  Clock
} from '../components/ui/icons';
import { ActivityType } from '../types';

export const ActivityPage: React.FC = () => {
  const { activity, executeAISearch, executeTraditionalSearch, refreshLibrary } = useLibrary();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const handleClear = async () => {
    await assetRepository.clearActivity();
    await refreshLibrary();
    showToast('Activity history cleared', 'info');
  };

  const getActivityIcon = (type: ActivityType) => {
    switch (type) {
      case 'ai_query':
        return <Sparkles className="w-4 h-4 text-[#ff5500]" />;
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
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const handleRerun = (item: typeof activity[0]) => {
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

  return (
    <div className="studio-page flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-6 text-[13px] bg-[#090a0f] pb-24">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#181923] pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Activity & Audit Log</h1>
          <p className="text-xs text-[#7e8292] mt-1">
            Real-time chronological timeline of visual retrieval queries, uploads, collections, and downloads.
          </p>
        </div>

        {activity.length > 0 && (
          <button type="button"
            onClick={handleClear}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#2b2d39] text-xs text-[#8e929e] hover:text-red-400 hover:border-red-500/30 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear History</span>
          </button>
        )}
      </div>

      {/* Activity Timeline */}
      {activity.length === 0 ? (
        <div className="py-24 text-center text-[#707482] max-w-sm mx-auto">
          <Clock className="w-10 h-10 mx-auto mb-3 opacity-30 text-[#8e929e]" />
          <p className="text-sm font-semibold text-white">No recorded activity yet</p>
          <p className="text-xs mt-1 text-[#65697a]">Queries, refinements, uploads and downloads will appear here in chronological order.</p>
        </div>
      ) : (
        <div className="space-y-2.5 max-w-3xl">
          {activity.map(item => (
            <div
              key={item.id}
              className="p-3.5 rounded-2xl bg-[#111218] border border-[#1e202b] hover:border-[#2f3240] transition-colors flex items-start justify-between gap-4 group"
            >
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-[#161822] border border-[#262835] shrink-0 mt-0.5 shadow-xs">
                  {getActivityIcon(item.type)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-white text-xs">{item.title}</span>
                    <span className="text-[10px] text-[#5e6273] font-mono">
                      {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-xs text-[#8a8e9e] mt-0.5">{item.description}</p>
                </div>
              </div>

              {item.metadata?.query && (
                <button type="button"
                  onClick={() => handleRerun(item)}
                  className="px-2.5 py-1 rounded-xl bg-[#161822] hover:bg-[#202230] border border-[#262835] text-[11px] text-[#9ea3b5] hover:text-white flex items-center gap-1 transition-colors cursor-pointer shrink-0"
                >
                  <span>Re-run</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
