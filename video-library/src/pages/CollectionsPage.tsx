import React, { useState } from 'react';
import { useLibrary } from '../context/LibraryContext';
import { assetRepository } from '../services/repositories/AssetRepository';
import { Folder, Plus, Trash2, ArrowUpRight, Image as ImageIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

export const CollectionsPage: React.FC = () => {
  const { collections, refreshLibrary, allAssets } = useLibrary();
  const [isCreating, setIsCreating] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await assetRepository.createCollection(name, description);
    setName('');
    setDescription('');
    setIsCreating(false);
    await refreshLibrary();
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this collection?')) {
      await assetRepository.deleteCollection(id);
      await refreshLibrary();
    }
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-6 text-[13px]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#181920] pb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">Collections</h1>
          <p className="text-xs text-[#8e929e] mt-1">
            Organize visual assets into campaign sets, client deliverables, and thematic groups.
          </p>
        </div>

        <button
          onClick={() => setIsCreating(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-black font-semibold text-xs hover:bg-neutral-200 transition-colors shadow-xs cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Collection</span>
        </button>
      </div>

      {/* Create Collection Inline Form */}
      {isCreating && (
        <form onSubmit={handleCreate} className="p-4 rounded-xl bg-[#14151b] border border-[#262835] space-y-3 animate-fade-in">
          <h2 className="text-xs font-semibold text-white uppercase tracking-wider">Create New Collection</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] text-[#717584] block font-medium mb-1">Collection Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Summer Lookbook"
                className="w-full bg-[#181920] border border-[#2b2d39] rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] text-[#717584] block font-medium mb-1">Description</label>
              <input
                type="text"
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Brief summary of assets"
                className="w-full bg-[#181920] border border-[#2b2d39] rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setIsCreating(false)}
              className="px-3 py-1.5 rounded-lg border border-[#262835] text-xs text-[#8e929e] hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg bg-white text-black font-semibold text-xs hover:bg-neutral-200 shadow-xs"
            >
              Create Collection
            </button>
          </div>
        </form>
      )}

      {/* Collections Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {collections.map(col => {
          // Resolve actual cover photo
          const coverAsset = allAssets.find(a => col.assetIds.includes(a.id));
          const count = col.assetIds.length;

          return (
            <Link
              key={col.id}
              to={`/collections/${col.id}`}
              className="group relative flex flex-col bg-[#131418] border border-[#22242c] hover:border-[#383b4b] rounded-xl overflow-hidden transition-all duration-200"
            >
              {/* Cover Image Container */}
              <div className="h-40 bg-[#0c0d10] overflow-hidden relative flex items-center justify-center">
                {col.coverImageUrl || coverAsset?.imageUrl ? (
                  <img
                    src={col.coverImageUrl || coverAsset?.imageUrl}
                    alt={col.name}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex flex-col items-center text-[#555966]">
                    <Folder className="w-8 h-8 mb-1" />
                    <span className="text-[11px]">Empty collection</span>
                  </div>
                )}

                <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-xs text-[10px] font-medium text-white">
                  {count} {count === 1 ? 'asset' : 'assets'}
                </div>
              </div>

              {/* Info */}
              <div className="p-3.5 flex flex-col justify-between flex-1">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-white text-sm group-hover:text-white truncate">
                      {col.name}
                    </h3>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#5e6372] group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <p className="text-xs text-[#7e8290] mt-1 line-clamp-2 leading-relaxed">
                    {col.description || 'Curated visual assets'}
                  </p>
                </div>

                <div className="pt-3 mt-3 border-t border-[#1a1b22] flex items-center justify-between text-[11px] text-[#606473]">
                  <span>Updated {new Date(col.updatedAt).toLocaleDateString()}</span>
                  <button
                    onClick={e => handleDelete(col.id, e)}
                    className="p-1 text-[#606473] hover:text-red-400 rounded transition-colors"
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
