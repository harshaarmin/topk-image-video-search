import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useLibrary } from '../context/LibraryContext';
import { assetRepository } from '../services/repositories/AssetRepository';
import { Collection, Asset } from '../types';
import { AssetCard } from '../components/gallery/AssetCard';
import { ArrowLeft, Trash2, Edit3, Check, Folder } from 'lucide-react';

export const CollectionDetailPage: React.FC = () => {
  const { collectionId } = useParams<{ collectionId: string }>();
  const navigate = useNavigate();
  const { allAssets, refreshLibrary } = useLibrary();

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
      <div className="flex-1 p-8 text-center text-[#8e929e]">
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
    await refreshLibrary();
  };

  const handleDelete = async () => {
    if (confirm(`Delete collection "${collection.name}"?`)) {
      await assetRepository.deleteCollection(collection.id);
      await refreshLibrary();
      navigate('/collections');
    }
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-6 text-[13px]">
      {/* Back button and title */}
      <div>
        <Link
          to="/collections"
          className="inline-flex items-center gap-1.5 text-xs text-[#8e929e] hover:text-white mb-3"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Collections</span>
        </Link>

        {isEditing ? (
          <div className="p-4 rounded-xl bg-[#14151b] border border-[#242633] space-y-3">
            <input
              type="text"
              value={editName}
              onChange={e => setEditName(e.target.value)}
              className="text-xl font-semibold bg-[#1a1b22] px-3 py-1.5 rounded-lg text-white border border-[#303342] w-full"
            />
            <input
              type="text"
              value={editDesc}
              onChange={e => setEditDesc(e.target.value)}
              className="text-xs text-[#c4c7d2] bg-[#1a1b22] px-3 py-1.5 rounded-lg border border-[#303342] w-full"
            />
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setIsEditing(false)}
                className="px-3 py-1 rounded-lg border border-[#2c2e3c] text-xs text-[#8e929e]"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveRename}
                className="px-3 py-1 rounded-lg bg-white text-black font-semibold text-xs"
              >
                Save
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-semibold text-white tracking-tight">{collection.name}</h1>
                <button
                  onClick={() => setIsEditing(true)}
                  className="p-1 text-[#646876] hover:text-white cursor-pointer"
                  title="Rename collection"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-xs text-[#8e929e] mt-1">{collection.description}</p>
              <p className="text-[11px] text-[#606473] mt-2">
                {assetsInCollection.length} {assetsInCollection.length === 1 ? 'asset' : 'assets'} in this collection
              </p>
            </div>

            <button
              onClick={handleDelete}
              className="p-2 text-[#727685] hover:text-red-400 rounded-lg hover:bg-[#181920] transition-colors"
              title="Delete collection"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Assets Grid */}
      {assetsInCollection.length === 0 ? (
        <div className="py-20 text-center text-[#707482]">
          <Folder className="w-10 h-10 mx-auto mb-2 opacity-40" />
          <p className="text-sm font-medium text-white">No assets in this collection yet</p>
          <p className="text-xs mt-1">Select images from the Library and add them using bulk actions.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {assetsInCollection.map(asset => (
            <div key={asset.id} className="relative group">
              <AssetCard asset={asset} />
              <button
                onClick={async () => {
                  await assetRepository.removeAssetFromCollection(collection.id, asset.id);
                  setCollection(prev =>
                    prev ? { ...prev, assetIds: prev.assetIds.filter(id => id !== asset.id) } : null
                  );
                  await refreshLibrary();
                }}
                className="absolute bottom-11 right-2 z-20 px-2 py-0.5 rounded bg-black/80 text-[10px] text-red-400 hover:text-red-300 opacity-0 group-hover:opacity-100 transition-opacity"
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
