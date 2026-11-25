import React, { useState } from 'react';
import { useLibrary } from '../context/LibraryContext';
import { useToast } from '../context/ToastContext';
import { assetRepository } from '../services/repositories/AssetRepository';
import { Folder, Plus, Trash2, ArrowUpRight, Image as ImageIcon } from '../components/ui/icons';
import { Link } from 'react-router-dom';

export const CollectionsPage: React.FC = () => {
  const { collections, refreshLibrary, allAssets } = useLibrary();
  const { showToast } = useToast();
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
    <div className="studio-page flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-6 text-[13px] bg-[#090a0f] pb-24">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#181923] pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Collections</h1>
          <p className="text-xs text-[#717688] mt-1">
            Organize visual assets into campaign sets, client deliverables, and thematic groups.
          </p>
        </div>

        <button type="button"
          onClick={() => setIsCreating(true)}
          className="h-[36px] min-h-[36px] max-h-[36px] flex items-center gap-1.5 px-3.5 rounded-xl bg-white text-black font-semibold text-xs hover:bg-neutral-200 transition-colors shadow-xs cursor-pointer active:scale-95 shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Collection</span>
        </button>
      </div>

      {/* Create Collection Inline Form */}
      {isCreating && (
        <form onSubmit={handleCreate} className="p-5 rounded-2xl bg-[#111218] border border-[#262838] space-y-4 animate-fade-in shadow-xl max-w-2xl">
          <h2 className="text-xs font-bold text-white uppercase tracking-wider">Create New Collection</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="text-[11px] text-[#717688] block font-medium mb-1">Collection Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Summer Commercial Lookbook"
                className="w-full bg-[#161822] border border-[#292c3c] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#ff5500]"
              />
            </div>
            <div>
              <label className="text-[11px] text-[#717688] block font-medium mb-1">Description</label>
              <input
                type="text"
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Brief summary of assets"
                className="w-full bg-[#161822] border border-[#292c3c] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#ff5500]"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setIsCreating(false)}
              className="h-[36px] min-h-[36px] max-h-[36px] px-3.5 rounded-xl border border-[#262835] text-xs text-[#717688] hover:text-white cursor-pointer flex items-center justify-center shrink-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-[36px] min-h-[36px] max-h-[36px] px-4 rounded-xl bg-white text-black font-semibold text-xs hover:bg-neutral-200 shadow-xs cursor-pointer active:scale-95 flex items-center justify-center shrink-0"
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
              className="group relative flex flex-col bg-[#111218] border border-[#1e202b] hover:border-[#35394d] rounded-2xl overflow-hidden transition-all duration-200 shadow-sm hover:shadow-xl"
            >
              <div className="h-44 bg-[#090a0f] overflow-hidden relative flex items-center justify-center">
                {col.coverImageUrl || coverAsset?.imageUrl ? (
                  <img
                    src={col.coverImageUrl || coverAsset?.imageUrl}
                    alt={col.name}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex flex-col items-center text-[#717688]">
                    <Folder className="w-8 h-8 mb-1.5 text-[#ff8a24]" />
                    <span className="text-[11px]">Empty collection</span>
                  </div>
                )}

                <div className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-lg bg-black/80 backdrop-blur-md text-[10px] font-semibold text-white border border-white/10">
                  {count} {count === 1 ? 'asset' : 'assets'}
                </div>
              </div>

              <div className="p-4 flex flex-col justify-between flex-1">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-white text-[14px] group-hover:text-[#ff8a24] transition-colors truncate">
                      {col.name}
                    </h3>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#717688] group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <p className="text-xs text-[#717688] mt-1 line-clamp-2 leading-relaxed">
                    {col.description || 'Curated visual assets'}
                  </p>
                </div>

                <div className="pt-3 mt-3 border-t border-[#181a24] flex items-center justify-between text-[11px] text-[#717688]">
                  <span>Updated {new Date(col.updatedAt).toLocaleDateString()}</span>
                  <button type="button"
                    onClick={e => handleDelete(col.id, col.name, e)}
                    className="p-1.5 text-[#717688] hover:text-red-400 rounded-lg hover:bg-red-500/10 transition-colors"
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
