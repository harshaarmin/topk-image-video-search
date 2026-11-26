import React from 'react';
import { Link } from 'react-router-dom';
import { useLibrary } from '../context/LibraryContext';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';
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
  const { theme } = useTheme();
  const isLight = theme === 'light';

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
    <div className={`studio-page flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-6 text-[13px] pb-24 transition-colors ${
      isLight ? 'bg-[#faf8f5] text-[#121316]' : 'bg-[#090a0f] text-white'
    }`}>
      {/* Breadcrumb & Navigation */}
      <div>
        <div className={`flex items-center gap-2 text-[11px] mb-2 ${isLight ? 'text-[#717688]' : 'text-[#717688]'}`}>
          <Link to="/library" className={`transition-colors ${isLight ? 'hover:text-[#121316]' : 'hover:text-white'}`}>
            Image Library
          </Link>
          <span>/</span>
          <span className={isLight ? 'text-[#525866] font-medium' : 'text-[#9ea3b8]'}>Favorites</span>
        </div>

        {/* Title & Stats */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className={`text-2xl font-bold tracking-tight flex items-center gap-2.5 ${
              isLight ? 'text-[#121316]' : 'text-white'
            }`}>
              <Heart className="w-6 h-6 text-red-500 fill-current" />
              <span>Favorites</span>
            </h1>
            <p className={`text-[12px] mt-0.5 ${isLight ? 'text-[#525866]' : 'text-[#717688]'}`}>
              {favouriteAssets.length} saved visual asset{favouriteAssets.length === 1 ? '' : 's'}
            </p>
          </div>

          {/* Metric Badges */}
          <div className="flex flex-wrap items-center gap-2 text-[12px] font-medium">
            <div className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl border shadow-xs ${
              isLight ? 'bg-white border-[#e2e4ea] text-[#525866]' : 'bg-[#111218] border-[#202230] text-[#9ea3b8]'
            }`}>
              <Layers className="w-4 h-4 text-[#ff5500]" />
              <span className={`text-[13px] font-bold font-mono ${isLight ? 'text-[#121316]' : 'text-white'}`}>{favouriteAssets.length}</span>
              <span className="text-[#717688] text-[11px]">Saved</span>
            </div>

            {selectedAssetIds.length > 0 && (
              <>
                <div className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl border shadow-xs ${
                  isLight ? 'bg-white border-[#e2e4ea] text-[#525866]' : 'bg-[#111218] border-[#202230] text-[#9ea3b8]'
                }`}>
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span className={`text-[13px] font-bold font-mono ${isLight ? 'text-[#121316]' : 'text-white'}`}>{selectedAssetIds.length}</span>
                  <span className="text-[#717688] text-[11px]">Selected</span>
                </div>

                <button type="button"
                  onClick={handleDownloadZip}
                  className={`h-[36px] min-h-[36px] max-h-[36px] flex items-center gap-1.5 px-3.5 rounded-xl font-semibold cursor-pointer text-xs shadow-xs active:scale-95 shrink-0 transition-all ${
                    isLight
                      ? 'bg-[#121316] text-white hover:bg-black'
                      : 'bg-white text-black hover:bg-neutral-200'
                  }`}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download ZIP</span>
                </button>

                <button type="button"
                  onClick={handleExportCSV}
                  className={`h-[36px] min-h-[36px] max-h-[36px] flex items-center gap-1.5 px-3.5 rounded-xl border text-xs shrink-0 cursor-pointer transition-colors ${
                    isLight
                      ? 'bg-white border-[#e2e4ea] text-[#525866] hover:text-[#121316] hover:bg-[#f5f3ef]'
                      : 'bg-[#161722] border-[#262838] text-[#9ea3b8] hover:text-white hover:bg-[#1c1d28]'
                  }`}
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-[#ff5500]" />
                  <span>Export CSV</span>
                </button>

                <button type="button"
                  onClick={clearSelection}
                  className={`text-xs underline cursor-pointer ${isLight ? 'text-[#717688] hover:text-[#121316]' : 'text-[#717688] hover:text-white'}`}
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
          <div className={`w-16 h-16 rounded-2xl border flex items-center justify-center mx-auto shadow-xl ${
            isLight ? 'bg-white border-[#e2e4ea] text-[#8c92a4]' : 'bg-[#12131a] border-[#222432] text-[#717688]'
          }`}>
            <Heart className="w-8 h-8 text-red-500/40" />
          </div>
          <div>
            <h3 className={`text-base font-bold ${isLight ? 'text-[#121316]' : 'text-white'}`}>No favorite assets saved yet</h3>
            <p className={`text-xs mt-1.5 leading-relaxed ${isLight ? 'text-[#525866]' : 'text-[#717688]'}`}>
              Click the heart icon on any image card in the library or preview modal to save it to your curated favorites list.
            </p>
          </div>
          <Link
            to="/library"
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-xs transition-all shadow-xs ${
              isLight
                ? 'bg-[#121316] text-white hover:bg-black'
                : 'bg-white text-black hover:bg-neutral-200'
            }`}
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
