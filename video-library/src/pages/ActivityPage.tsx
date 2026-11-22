import React from 'react';
import { useLibrary } from '../context/LibraryContext';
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
} from 'lucide-react';
import { ActivityType } from '../types';

export const ActivityPage: React.FC = () => {
  const { activity, executeAISearch, executeTraditionalSearch, refreshLibrary } = useLibrary();
  const navigate = useNavigate();

  const handleClear = async () => {
    if (confirm('Clear all activity logs?')) {
      await assetRepository.clearActivity();
      await refreshLibrary();
    }
  };

  const getActivityIcon = (type: ActivityType) => {
    switch (type) {
      case 'ai_query':
        return <Sparkles className="w-4 h-4 text-sky-400" />;
      case 'search':
        return <Search className="w-4 h-4 text-emerald-400" />;
      case 'upload':
        return <Upload className="w-4 h-4 text-purple-400" />;
      case 'download':
        return <Download className="w-4 h-4 text-amber-400" />;
      case 'collection_created':
      case 'collection_updated':
        return <FolderPlus className="w-4 h-4 text-blue-400" />;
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
    <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-6 text-[13px]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#181920] pb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">Activity & Audit Log</h1>
          <p className="text-xs text-[#8e929e] mt-1">
            Real-time chronological timeline of visual retrieval queries, uploads, collections, and downloads.
          </p>
        </div>

        {activity.length > 0 && (
          <button
            onClick={handleClear}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#2b2d39] text-xs text-[#8e929e] hover:text-red-400 hover:border-red-500/30 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear History</span>
          </button>
        )}
      </div>

      {/* Activity Timeline */}
      {activity.length === 0 ? (
        <div className="py-20 text-center text-[#707482]">
          <Clock className="w-10 h-10 mx-auto mb-2 opacity-40" />
          <p className="text-sm font-medium text-white">No recorded activity yet</p>
          <p className="text-xs mt-1">Queries, refinements, uploads and downloads will appear here.</p>
        </div>
      ) : (
        <div className="space-y-2.5 max-w-3xl">
          {activity.map(item => (
            <div
              key={item.id}
              className="p-3.5 rounded-xl bg-[#131418] border border-[#20222a] hover:border-[#2f3240] transition-colors flex items-start justify-between gap-4 group"
            >
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-[#181922] border border-[#262835] shrink-0 mt-0.5">
                  {getActivityIcon(item.type)}
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-white text-xs">{item.title}</h3>
                    {item.matchCount !== undefined && (
                      <span className="px-1.5 py-0.2 rounded bg-[#1e2029] text-[10px] text-[#a4a8b8]">
                        {item.matchCount} {item.matchCount === 1 ? 'match' : 'matches'}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#8e929e] mt-0.5 leading-relaxed">{item.description}</p>
                  <p className="text-[10px] text-[#5c606e] mt-1.5">
                    {new Date(item.timestamp).toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Action Button */}
              {(item.metadata?.query || item.metadata?.collectionId) && (
                <button
                  onClick={() => handleRerun(item)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#181922] hover:bg-white hover:text-black border border-[#282a36] text-[11px] text-[#c4c7d2] shrink-0 transition-colors cursor-pointer"
                >
                  <span>{item.metadata?.collectionId ? 'View' : 'Re-run'}</span>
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
