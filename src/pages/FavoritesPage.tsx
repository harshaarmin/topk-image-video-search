import React from 'react';
import { Link } from 'react-router-dom';
import { useLibrary } from '../context/LibraryContext';
import { useToast } from '../context/ToastContext';
import { AssetCard } from '../components/gallery/AssetCard';
import { Heart, Download, FileSpreadsheet, ArrowLeft, CheckCircle2, Layers } from '../components/ui/icons';

export const FavoritesPage: React.FC = () => {
  const {
    favouriteAssets,
    selectedAssetIds,
    clearSelection,
    downloadSelectedZip,
    exportSelectedCSV
  } = useLibrary();

  const { showToast } = useToast();

  const handleDownloadZip = async () => {
    showToast(`Downloading ZIP archive for ${selectedAssetIds.length} assets...`, 'info');
    await downloadSelectedZip();
    showToast(`Downloaded ZIP archive`, 'success');
  };

  const handleExportCSV = () => {
    exportSelectedCSV();
    showToast(`Exported CSV for ${selectedAssetIds.length > 0 ? selectedAssetIds.length : favouriteAssets.length} assets`, 'success');
  };

  return (
    <div className="studio-page flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-6 text-[13px] bg-[#090a0f] pb-24">
      {/* Breadcrumb & Navigation */}
      <div>
        <div className="flex items-center gap-2 text-[11px] text-[#717688] mb-2">
          <Link to="/library" className="hover:text-white transition-colors">
            Image Library
          </Link>
          <span>/</span>
          <span className="text-[#9ea3b8]">Favorites</span>
        </div>

        {/* Title & Stats */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
              <Heart className="w-6 h-6 text-red-500 fill-current" />
              <span>Favorites</span>
            </h1>
            <p className="text-[12px] text-[#717688] mt-0.5">
              {favouriteAssets.length} saved visual asset{favouriteAssets.length === 1 ? '' : 's'}
            </p>
          </div>

          {/* Metric Badges */}
          <div className="flex flex-wrap items-center gap-2 text-[12px] font-medium text-[#9ea3b8]">
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#111218] border border-[#202230]">
              <Layers className="w-4 h-4 text-[#ff8a24]" />
              <span className="text-white text-[13px] font-bold font-mono">{favouriteAssets.length}</span>
              <span className="text-[#717688] text-[11px]">Saved</span>
            </div>

            {selectedAssetIds.length > 0 && (
              <>
                <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#111218] border border-[#202230]">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="text-white text-[13px] font-bold font-mono">{selectedAssetIds.length}</span>
                  <span className="text-[#717688] text-[11px]">Selected</span>
                </div>

                <button type="button"
                  onClick={handleDownloadZip}
                  className="h-[36px] min-h-[36px] max-h-[36px] flex items-center gap-1.5 px-3.5 rounded-xl bg-white text-black font-semibold hover:bg-neutral-200 transition-colors cursor-pointer text-xs shadow-xs active:scale-95 shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download ZIP</span>
                </button>

                <button type="button"
                  onClick={handleExportCSV}
                  className="h-[36px] min-h-[36px] max-h-[36px] flex items-center gap-1.5 px-3.5 rounded-xl bg-[#161722] border border-[#262838] text-[#9ea3b8] hover:text-white hover:bg-[#1c1d28] transition-colors cursor-pointer text-xs shrink-0"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-[#ff8a24]" />
                  <span>Export CSV</span>
                </button>

                <button type="button"
                  onClick={clearSelection}
                  className="text-xs text-[#717688] hover:text-white underline cursor-pointer"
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
        <div className="py-24 text-center space-y-4 max-w-md mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-[#12131a] border border-[#222432] flex items-center justify-center mx-auto text-[#717688] shadow-xl">
            <Heart className="w-8 h-8 text-red-500/40" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">No favorite assets saved yet</h3>
            <p className="text-xs text-[#717688] mt-1.5 leading-relaxed">
              Click the heart icon on any image card in the library or preview modal to save it to your curated favorites list.
            </p>
          </div>
          <Link
            to="/library"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-black font-semibold text-xs hover:bg-neutral-200 transition-all shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Browse Image Library</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5">
          {favouriteAssets.map(asset => (
            <AssetCard key={asset.id} asset={asset} />
          ))}
        </div>
      )}
    </div>
  );
};
