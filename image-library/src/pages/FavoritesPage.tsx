import React from 'react';
import { Link } from 'react-router-dom';
import { useLibrary } from '../context/LibraryContext';
import { AssetCard } from '../components/gallery/AssetCard';
import { Heart, Download, FileSpreadsheet, ArrowLeft, CheckCircle2, Layers } from 'lucide-react';

export const FavoritesPage: React.FC = () => {
  const {
    favouriteAssets,
    selectedAssetIds,
    clearSelection,
    downloadSelectedZip,
    exportSelectedCSV
  } = useLibrary();

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-6 text-[13px]">
      {/* Breadcrumb & Navigation */}
      <div>
        <div className="flex items-center gap-2 text-[11px] text-[#6e7280] mb-2">
          <Link to="/library" className="hover:text-white transition-colors">
            Image Library
          </Link>
          <span>/</span>
          <span className="text-[#a4a8b5]">Favorites</span>
        </div>

        {/* Title & Stats */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
              <Heart className="w-6 h-6 text-red-500 fill-current" />
              <span>Favorites</span>
            </h1>
            <p className="text-[12px] text-[#787c8a] mt-0.5">
              {favouriteAssets.length} saved asset{favouriteAssets.length === 1 ? '' : 's'}
            </p>
          </div>

          {/* Metric Badges */}
          <div className="flex flex-wrap items-center gap-2 text-[12px] font-medium text-[#9a9ea9]">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#14151a] border border-[#242733]">
              <Layers className="w-4 h-4 text-[#8a8e9d]" />
              <span className="text-white text-[13px] font-bold">{favouriteAssets.length}</span>
              <span className="text-[#686c78] text-[11px]">Saved</span>
            </div>

            {selectedAssetIds.length > 0 && (
              <>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#14151a] border border-[#242733]">
                  <CheckCircle2 className="w-4 h-4 text-[#8a8e9d]" />
                  <span className="text-white text-[13px] font-bold">{selectedAssetIds.length}</span>
                  <span className="text-[#686c78] text-[11px]">Selected</span>
                </div>

                <button
                  onClick={downloadSelectedZip}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white text-black font-semibold hover:bg-neutral-200 transition-colors cursor-pointer text-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download ZIP</span>
                </button>

                <button
                  onClick={exportSelectedCSV}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#16171d] border border-[#282a36] text-[#d4d6e0] hover:text-white hover:bg-[#1c1d25] transition-colors cursor-pointer text-xs"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>

                <button
                  onClick={clearSelection}
                  className="text-xs text-[#8a8e9d] hover:text-white underline cursor-pointer"
                >
                  Clear
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Favorites Content */}
      {favouriteAssets.length === 0 ? (
        <div className="py-20 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-[#14151b] border border-[#242633] flex items-center justify-center mx-auto text-[#626675]">
            <Heart className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">No favorite assets yet</h3>
            <p className="text-xs text-[#707482] mt-1 max-w-sm mx-auto">
              Click the heart icon on any image card in the library or preview modal to save it to your favorites.
            </p>
          </div>
          <Link
            to="/library"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1a1b22] border border-[#2d303f] hover:border-[#424659] text-white text-xs font-medium transition-all"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Explore Library</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
          {favouriteAssets.map(asset => (
            <AssetCard key={asset.id} asset={asset} />
          ))}
        </div>
      )}
    </div>
  );
};
