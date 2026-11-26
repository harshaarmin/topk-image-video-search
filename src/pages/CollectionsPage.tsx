import React, { useState } from 'react';
import { useLibrary } from '../context/LibraryContext';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';
import { assetRepository } from '../services/repositories/AssetRepository';
import { Folder, Plus, Trash2, ArrowUpRight, Image as ImageIcon } from '../components/ui/icons';
import { Link } from 'react-router-dom';

export const CollectionsPage: React.FC = () => {
  const { collections, refreshLibrary, allAssets } = useLibrary();
  const { showToast } = useToast();
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const [isCreating, setIsCreating] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await assetRepository.createCollection(name, description);
    showToast(`Created collection "${name}"`, 'success');
    setName('');
    setDescription('');
    setIsCreating(false);
    await refreshLibrary();
  };

  const handleDelete = async (id: string, colName: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await assetRepository.deleteCollection(id);
    showToast(`Deleted collection "${colName}"`, 'info');
    await refreshLibrary();
  };

  return (
    <div className={`studio-page flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-6 text-[13px] pb-24 transition-colors ${
      isLight ? 'bg-[#faf8f5] text-[#121316]' : 'bg-[#090a0f] text-white'
    }`}>
      {/* Header */}
      <div className={`flex items-center justify-between border-b pb-4 ${
        isLight ? 'border-[#e8e5df]' : 'border-[#181923]'
      }`}>
        <div>
          <h1 className={`text-2xl font-bold tracking-tight ${isLight ? 'text-[#121316]' : 'text-white'}`}>
            Collections
          </h1>
          <p className={`text-xs mt-1 ${isLight ? 'text-[#525866]' : 'text-[#717688]'}`}>
            Organize visual assets into campaign sets, client deliverables, and thematic groups.
          </p>
        </div>

        <button type="button"
          onClick={() => setIsCreating(true)}
          className={`h-[36px] min-h-[36px] max-h-[36px] flex items-center gap-1.5 px-3.5 rounded-xl font-semibold text-xs transition-all shadow-xs cursor-pointer active:scale-95 shrink-0 ${
            isLight
              ? 'bg-[#121316] text-white hover:bg-black'
              : 'bg-white text-black hover:bg-neutral-200'
          }`}
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Collection</span>
        </button>
      </div>

      {/* Create Collection Inline Form */}
      {isCreating && (
        <form onSubmit={handleCreate} className={`p-5 rounded-2xl border space-y-4 animate-fade-in shadow-xl max-w-2xl transition-colors ${
          isLight
            ? 'bg-white border-[#e2e4ea] shadow-[0_16px_40px_rgba(0,0,0,0.08)]'
            : 'bg-[#111218] border-[#262838]'
        }`}>
          <h2 className={`text-xs font-bold uppercase tracking-wider ${isLight ? 'text-[#121316]' : 'text-white'}`}>
            Create New Collection
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={`text-[11px] block font-medium mb-1 ${isLight ? 'text-[#525866]' : 'text-[#717688]'}`}>
                Collection Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Summer Commercial Lookbook"
                className={`w-full rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-[#ff5500] ${
                  isLight
                    ? 'bg-[#faf8f5] border border-[#d9dfe8] text-[#121316] placeholder-[#8c92a4]'
                    : 'bg-[#161822] border border-[#292c3c] text-white'
                }`}
              />
            </div>
            <div>
              <label className={`text-[11px] block font-medium mb-1 ${isLight ? 'text-[#525866]' : 'text-[#717688]'}`}>
                Description
              </label>
              <input
                type="text"
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Brief summary of assets"
                className={`w-full rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-[#ff5500] ${
                  isLight
                    ? 'bg-[#faf8f5] border border-[#d9dfe8] text-[#121316] placeholder-[#8c92a4]'
                    : 'bg-[#161822] border border-[#292c3c] text-white'
                }`}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setIsCreating(false)}
              className={`h-[36px] min-h-[36px] max-h-[36px] px-3.5 rounded-xl border text-xs cursor-pointer flex items-center justify-center shrink-0 transition-colors ${
                isLight
                  ? 'border-[#d9dfe8] text-[#525866] hover:text-[#121316] hover:bg-[#f5f3ef]'
                  : 'border-[#262835] text-[#717688] hover:text-white'
              }`}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`h-[36px] min-h-[36px] max-h-[36px] px-4 rounded-xl font-semibold text-xs shadow-xs cursor-pointer active:scale-95 flex items-center justify-center shrink-0 transition-all ${
                isLight
                  ? 'bg-[#121316] text-white hover:bg-black'
                  : 'bg-white text-black hover:bg-neutral-200'
              }`}
            >
              Create Collection
            </button>
          </div>
        </form>
      )}

      {/* Collections Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {collections.map(col => {
          const coverAsset = allAssets.find(a => col.assetIds.includes(a.id));
          const count = col.assetIds.length;

          return (
            <Link
              key={col.id}
              to={`/collections/${col.id}`}
              className={`group relative flex flex-col rounded-2xl overflow-hidden transition-all duration-200 ${
                isLight
                  ? 'bg-white border border-[#e5e7eb] hover:border-[#ffaa80] shadow-xs hover:shadow-xl'
                  : 'bg-[#111218] border border-[#1e202b] hover:border-[#35394d] shadow-sm hover:shadow-xl'
              }`}
            >
              <div className={`h-44 overflow-hidden relative flex items-center justify-center ${
                isLight ? 'bg-[#f8f6f2]' : 'bg-[#090a0f]'
              }`}>
                {col.coverImageUrl || coverAsset?.imageUrl ? (
                  <img
                    src={col.coverImageUrl || coverAsset?.imageUrl}
                    alt={col.name}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex flex-col items-center text-[#717688]">
                    <Folder className="w-8 h-8 mb-1.5 text-[#ff5500]" />
                    <span className="text-[11px]">Empty collection</span>
                  </div>
                )}

                <div className={`absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-lg backdrop-blur-md text-[10px] font-semibold border ${
                  isLight
                    ? 'bg-white/90 text-[#121316] border-[#e2e4ea] shadow-xs'
                    : 'bg-black/80 text-white border-white/10'
                }`}>
                  {count} {count === 1 ? 'asset' : 'assets'}
                </div>
              </div>

              <div className="p-4 flex flex-col justify-between flex-1">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className={`font-semibold text-[14px] transition-colors truncate ${
                      isLight
                        ? 'text-[#121316] group-hover:text-[#ff5500]'
                        : 'text-white group-hover:text-[#ff8a24]'
                    }`}>
                      {col.name}
                    </h3>
                    <ArrowUpRight className={`w-3.5 h-3.5 transition-all group-hover:translate-x-0.5 ${
                      isLight
                        ? 'text-[#8c92a4] group-hover:text-[#121316]'
                        : 'text-[#717688] group-hover:text-white'
                    }`} />
                  </div>
                  <p className={`text-xs mt-1 line-clamp-2 leading-relaxed ${
                    isLight ? 'text-[#525866]' : 'text-[#717688]'
                  }`}>
                    {col.description || 'Curated visual assets'}
                  </p>
                </div>

                <div className={`pt-3 mt-3 border-t flex items-center justify-between text-[11px] ${
                  isLight ? 'border-[#f0ede8] text-[#717688]' : 'border-[#181a24] text-[#717688]'
                }`}>
                  <span>Updated {new Date(col.updatedAt).toLocaleDateString()}</span>
                  <button type="button"
                    onClick={e => handleDelete(col.id, col.name, e)}
                    className={`p-1.5 rounded-lg transition-colors ${
                      isLight
                        ? 'text-[#8c92a4] hover:text-red-500 hover:bg-red-50'
                        : 'text-[#717688] hover:text-red-400 hover:bg-red-500/10'
                    }`}
                    title="Delete collection"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
