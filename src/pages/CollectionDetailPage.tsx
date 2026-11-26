import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useLibrary } from '../context/LibraryContext';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';
import { assetRepository } from '../services/repositories/AssetRepository';
import { Collection } from '../types';
import { AssetCard } from '../components/gallery/AssetCard';
import { ArrowLeft, Trash2, Edit3, Check, Folder } from '../components/ui/icons';

export const CollectionDetailPage: React.FC = () => {
  const { collectionId } = useParams<{ collectionId: string }>();
  const navigate = useNavigate();
  const { allAssets, refreshLibrary } = useLibrary();
  const { showToast } = useToast();
  const { theme } = useTheme();
  const isLight = theme === 'light';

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
    <div className={`studio-page flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-6 text-[13px] pb-24 transition-colors ${
      isLight ? 'bg-[#faf8f5] text-[#121316]' : 'bg-[#090a0f] text-white'
    }`}>
      {/* Back button and title */}
      <div>
        <Link
          to="/collections"
          className={`inline-flex items-center gap-1.5 text-xs mb-3 transition-colors ${
            isLight ? 'text-[#64748b] hover:text-[#121316]' : 'text-[#717688] hover:text-white'
          }`}
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Collections</span>
        </Link>

        {isEditing ? (
          <div className={`p-5 rounded-2xl border space-y-3.5 shadow-xl max-w-xl transition-colors ${
            isLight ? 'bg-white border-[#e2e4ea]' : 'bg-[#111218] border-[#262838]'
          }`}>
            <input
              type="text"
              value={editName}
              onChange={e => setEditName(e.target.value)}
              className={`text-lg font-bold px-3.5 py-2 rounded-xl border w-full focus:outline-none focus:border-[#ff5500] ${
                isLight
                  ? 'bg-[#faf8f5] border-[#d9dfe8] text-[#121316]'
                  : 'bg-[#161822] text-white border-[#2c3042]'
              }`}
            />
            <input
              type="text"
              value={editDesc}
              onChange={e => setEditDesc(e.target.value)}
              className={`text-xs px-3.5 py-2 rounded-xl border w-full focus:outline-none focus:border-[#ff5500] ${
                isLight
                  ? 'bg-[#faf8f5] border-[#d9dfe8] text-[#525866]'
                  : 'text-[#9ea3b8] bg-[#161822] border-[#2c3042]'
              }`}
            />
            <div className="flex gap-2 justify-end pt-1">
              <button type="button"
                onClick={() => setIsEditing(false)}
                className={`px-3.5 py-1.5 rounded-xl border text-xs cursor-pointer transition-colors ${
                  isLight
                    ? 'border-[#d9dfe8] text-[#525866] hover:text-[#121316] hover:bg-[#f5f3ef]'
                    : 'border-[#2c2e3c] text-[#717688] hover:text-white'
                }`}
              >
                Cancel
              </button>
              <button type="button"
                onClick={handleSaveRename}
                className={`px-4 py-1.5 rounded-xl font-semibold text-xs cursor-pointer shadow-xs active:scale-95 transition-all ${
                  isLight
                    ? 'bg-[#121316] text-white hover:bg-black'
                    : 'bg-white text-black hover:bg-neutral-200'
                }`}
              >
                Save Changes
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h1 className={`text-2xl font-bold tracking-tight ${isLight ? 'text-[#121316]' : 'text-white'}`}>{collection.name}</h1>
                <button type="button"
                  onClick={() => setIsEditing(true)}
                  className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                    isLight
                      ? 'text-[#64748b] hover:text-[#121316] hover:bg-[#f5f3ef]'
                      : 'text-[#717688] hover:text-white hover:bg-[#161822]'
                  }`}
                  title="Rename collection"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className={`text-xs mt-1 ${isLight ? 'text-[#525866]' : 'text-[#717688]'}`}>{collection.description}</p>
              <p className={`text-[11px] mt-2 font-mono ${isLight ? 'text-[#717688]' : 'text-[#717688]'}`}>
                {assetsInCollection.length} {assetsInCollection.length === 1 ? 'asset' : 'assets'} in this collection
              </p>
            </div>

            <button type="button"
              onClick={handleDelete}
              className={`p-2 rounded-xl transition-colors cursor-pointer border border-transparent ${
                isLight
                  ? 'text-[#64748b] hover:text-red-500 hover:bg-red-50 hover:border-red-200'
                  : 'text-[#717688] hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/20'
              }`}
              title="Delete collection"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Assets Grid */}
      {assetsInCollection.length === 0 ? (
        <div className={`py-24 text-center max-w-sm mx-auto ${isLight ? 'text-[#64748b]' : 'text-[#717688]'}`}>
          <Folder className="w-12 h-12 mx-auto mb-3 opacity-30 text-[#ff5500]" />
          <p className={`text-sm font-semibold ${isLight ? 'text-[#121316]' : 'text-white'}`}>No assets in this collection yet</p>
          <p className={`text-xs mt-1 ${isLight ? 'text-[#525866]' : 'text-[#717688]'}`}>Select images from the Library and add them using the bulk actions toolbar.</p>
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
