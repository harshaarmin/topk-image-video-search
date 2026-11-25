import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useLibrary } from '../context/LibraryContext';
import { useToast } from '../context/ToastContext';
import { assetRepository } from '../services/repositories/AssetRepository';
import { Collection } from '../types';
import { AssetCard } from '../components/gallery/AssetCard';
import { ArrowLeft, Trash2, Edit3, Check, Folder } from '../components/ui/icons';

export const CollectionDetailPage: React.FC = () => {
  const { collectionId } = useParams<{ collectionId: string }>();
  const navigate = useNavigate();
  const { allAssets, refreshLibrary } = useLibrary();
  const { showToast } = useToast();

  const [collection, setCollection] = useState<Collection | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');

  useEffect(() => {
    if (!collectionId) return;
    assetRepository.getCollectionById(collectionId).then(col => {
      if (col) {
        setCollection(col);
        setEditName(col.name);
        setEditDesc(col.description);
      }
    });
  }, [collectionId]);

  if (!collection) {
    return (
      <div className="flex-1 p-8 text-center text-[#717688]">
        <p>Loading collection details...</p>
      </div>
    );
  }

  const assetsInCollection = allAssets.filter(a => collection.assetIds.includes(a.id));

  const handleSaveRename = async () => {
    if (!editName.trim()) return;
    await assetRepository.updateCollection(collection.id, {
      name: editName,
      description: editDesc
    });
    setCollection(prev => prev ? { ...prev, name: editName, description: editDesc } : null);
    setIsEditing(false);
    showToast(`Updated collection details`, 'success');
    await refreshLibrary();
  };

  const handleDelete = async () => {
    await assetRepository.deleteCollection(collection.id);
    showToast(`Deleted collection "${collection.name}"`, 'info');
    await refreshLibrary();
    navigate('/collections');
  };

  return (
    <div className="studio-page flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-6 text-[13px] bg-[#090a0f] pb-24">
      {/* Back button and title */}
      <div>
        <Link
          to="/collections"
          className="inline-flex items-center gap-1.5 text-xs text-[#717688] hover:text-white mb-3"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Collections</span>
        </Link>

        {isEditing ? (
          <div className="p-5 rounded-2xl bg-[#111218] border border-[#262838] space-y-3.5 shadow-xl max-w-xl">
            <input
              type="text"
              value={editName}
              onChange={e => setEditName(e.target.value)}
              className="text-lg font-bold bg-[#161822] px-3.5 py-2 rounded-xl text-white border border-[#2c3042] w-full focus:outline-none focus:border-[#ff5500]"
            />
            <input
              type="text"
              value={editDesc}
              onChange={e => setEditDesc(e.target.value)}
              className="text-xs text-[#9ea3b8] bg-[#161822] px-3.5 py-2 rounded-xl border border-[#2c3042] w-full focus:outline-none focus:border-[#ff5500]"
            />
            <div className="flex gap-2 justify-end pt-1">
              <button type="button"
                onClick={() => setIsEditing(false)}
                className="px-3.5 py-1.5 rounded-xl border border-[#2c2e3c] text-xs text-[#717688] hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button type="button"
                onClick={handleSaveRename}
                className="px-4 py-1.5 rounded-xl bg-white text-black font-semibold text-xs hover:bg-neutral-200 cursor-pointer shadow-xs active:scale-95"
              >
                Save Changes
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-white tracking-tight">{collection.name}</h1>
                <button type="button"
                  onClick={() => setIsEditing(true)}
                  className="p-1.5 text-[#717688] hover:text-white rounded-lg hover:bg-[#161822] cursor-pointer transition-colors"
                  title="Rename collection"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-xs text-[#717688] mt-1">{collection.description}</p>
              <p className="text-[11px] text-[#717688] mt-2 font-mono">
                {assetsInCollection.length} {assetsInCollection.length === 1 ? 'asset' : 'assets'} in this collection
              </p>
            </div>

            <button type="button"
              onClick={handleDelete}
              className="p-2 text-[#717688] hover:text-red-400 rounded-xl hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-colors cursor-pointer"
              title="Delete collection"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Assets Grid */}
      {assetsInCollection.length === 0 ? (
        <div className="py-24 text-center text-[#717688] max-w-sm mx-auto">
          <Folder className="w-12 h-12 mx-auto mb-3 opacity-30 text-[#ff8a24]" />
          <p className="text-sm font-semibold text-white">No assets in this collection yet</p>
          <p className="text-xs mt-1 text-[#717688]">Select images from the Library and add them using the bulk actions toolbar.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5">
          {assetsInCollection.map(asset => (
            <div key={asset.id} className="relative group">
              <AssetCard asset={asset} />
              <button type="button"
                onClick={async () => {
                  await assetRepository.removeAssetFromCollection(collection.id, asset.id);
                  setCollection(prev =>
                    prev ? { ...prev, assetIds: prev.assetIds.filter(id => id !== asset.id) } : null
                  );
                  showToast(`Removed asset from collection`, 'info');
                  await refreshLibrary();
                }}
                className="absolute bottom-12 right-2.5 z-20 px-2 py-0.5 rounded-md bg-black/85 text-[10px] text-red-400 hover:text-red-300 opacity-0 group-hover:opacity-100 transition-opacity border border-red-500/20 shadow-md cursor-pointer"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
