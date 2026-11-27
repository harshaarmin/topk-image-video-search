import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { MobileHeader } from './MobileHeader';
import { MobileBottomNav } from './MobileBottomNav';
import { AskAIPanel } from '../ai-assistant/AskAIPanel';
import { VideoAskAIPanel } from '../ai-assistant/VideoAskAIPanel';
import { MobileAskAISheet } from '../ai-assistant/MobileAskAISheet';
import { MobileVideoAskAISheet } from '../ai-assistant/MobileVideoAskAISheet';
import { MobileFilterSheet } from '../filters/MobileFilterSheet';
import { AssetDetailModal } from '../gallery/AssetDetailModal';
import { UploadModal } from '../upload/UploadModal';
import { useLibrary } from '../../context/LibraryContext';
import { useVideoLibrary } from '../../context/VideoLibraryContext';
import { useAiPanelWidth } from '../../hooks/useAiPanelWidth';
import { useTheme } from '../../context/ThemeContext';
import { X, Sparkles } from '../ui/icons';

export const AppLayout: React.FC = () => {
  const { panelWidth } = useAiPanelWidth();
  const location = useLocation();
  const isVideoRoute = location.pathname.startsWith('/video-library');
  const videoDetailMatch = location.pathname.match(/\/video-library\/([^\/]+)/);
  const currentVideoId = videoDetailMatch ? videoDetailMatch[1] : undefined;

  // Image library context
  const {
    isAiPanelOpen: isImageAiOpen,
    setIsAiPanelOpen: setIsImageAiOpen,
    isSidebarOpen,
    setIsSidebarOpen,
    isMobileFilterOpen,
    setIsMobileFilterOpen
  } = useLibrary();

  // Video library context
  const {
    isAiPanelOpen: isVideoAiOpen,
    setIsAiPanelOpen: setIsVideoAiOpen
  } = useVideoLibrary();

  const isCurrentAiOpen = isVideoRoute ? isVideoAiOpen : isImageAiOpen;
  const toggleCurrentAi = () => {
    if (isVideoRoute) {
      setIsVideoAiOpen(!isVideoAiOpen);
    } else {
      setIsImageAiOpen(!isImageAiOpen);
    }
  };

  const [isMobileAskAIOpen, setIsMobileAskAIOpen] = useState(false);
  const [isMobileVideoAskAIOpen, setIsMobileVideoAskAIOpen] = useState(false);

  const isMobileAiOpen = isVideoRoute ? isMobileVideoAskAIOpen : isMobileAskAIOpen;
  const { theme } = useTheme();

  return (
    <div className={`app-shell ${theme === 'light' ? 'theme-light bg-[#faf8f5] text-[#121316]' : 'fresh-design theme-dark bg-[#000000] text-white'} flex h-screen w-screen overflow-hidden`}>
      {/* Permanent Desktop Left Sidebar (>= 1180px) */}
      <div className="hidden xl:block shrink-0 h-full">
        <Sidebar />
      </div>

      {/* Slide-over Sidebar Drawer for Tablet/Laptop (< 1180px) */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-50 xl:hidden flex">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-xs transition-opacity"
            onClick={() => setIsSidebarOpen(false)}
          />
          <div className="relative z-10 w-64 h-full shadow-2xl animate-slide-right">
            <Sidebar onCloseMobile={() => setIsSidebarOpen(false)} />
          </div>
        </div>
      )}

      {/* Main Center Workspace Column */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative h-full">
        {/* Desktop & Tablet Header (>= 768px) */}
        <div className="hidden md:block relative z-50">
          <Header />
        </div>

        {/* Mobile Header (< 768px) - Fixed Top Bar + Search & Filter Section */}
        <div className="md:hidden relative z-50">
          <MobileHeader />
        </div>

        {/* Page Content Viewport */}
        <main
          style={{ scrollbarGutter: 'stable' }}
          className="flex-1 overflow-y-auto pb-16 md:pb-0 flex flex-col min-h-0 relative z-10"
        >
          <Outlet />
        </main>
      </div>

      {/* Floating Ask AI Button for Mobile (< 768px) */}
      {!isMobileAiOpen && (
        <button type="button"
          onClick={() => {
            if (isVideoRoute) {
              setIsMobileVideoAskAIOpen(true);
            } else {
              setIsMobileAskAIOpen(true);
            }
          }}
          className="md:hidden fixed bottom-20 right-4 z-40 flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-[#FF5500] hover:bg-[#ff6a1a] text-white font-bold text-[13px] shadow-[0_0_24px_rgba(255,85,0,0.45)] active:scale-95 transition-all cursor-pointer"
          title="Open Ask AI"
        >
          <Sparkles className="w-4 h-4 text-white fill-white animate-pulse" />
          <span>Ask AI</span>
        </button>
      )}

      {/* Floating Ask AI Button for Tablet & Desktop (>= 768px when panel is closed) */}
      {!isCurrentAiOpen && (
        <button type="button"
          onClick={toggleCurrentAi}
          className="hidden md:flex fixed bottom-6 right-6 z-40 items-center gap-3 px-5 py-3.5 rounded-full bg-[#FF5500] hover:bg-[#ff6a1a] text-white font-bold text-[14px] shadow-[0_0_28px_rgba(255,85,0,0.45)] hover:shadow-[0_0_40px_rgba(255,85,0,0.65)] hover:scale-105 active:scale-95 transition-all cursor-pointer group"
          title="Open Ask AI Retrieval"
        >
          <Sparkles className="w-5 h-5 text-white fill-white group-hover:rotate-12 transition-transform" />
          <span>Ask AI</span>
        </button>
      )}

      {/* Permanent Desktop Right AI Panel (>= 1180px) */}
      <div className="hidden xl:block shrink-0 h-full">
        {isVideoRoute ? <VideoAskAIPanel currentVideoId={currentVideoId} /> : <AskAIPanel />}
      </div>

      {/* Slide-over Ask AI Drawer for Tablet/Laptop (768px - 1179px) */}
      {isCurrentAiOpen && (
        <div className="hidden md:flex xl:hidden fixed inset-0 z-50 justify-end">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs transition-opacity"
            onClick={toggleCurrentAi}
          />
          <div
            style={{ width: `${panelWidth}px` }}
            className="relative z-10 h-full max-w-full shadow-2xl animate-slide-left bg-[#080808] border-l border-[#1a1a1a] flex flex-col"
          >
            {isVideoRoute ? <VideoAskAIPanel currentVideoId={currentVideoId} inDrawer /> : <AskAIPanel inDrawer />}
          </div>
        </div>
      )}

      {/* Mobile Ask AI Bottom Sheet (< 768px) for Video Library */}
      <MobileVideoAskAISheet
        isOpen={isMobileVideoAskAIOpen}
        onClose={() => setIsMobileVideoAskAIOpen(false)}
        currentVideoId={currentVideoId}
      />

      {/* Mobile Ask AI Bottom Sheet (< 768px) for Image Library */}
      <MobileAskAISheet
        isOpen={isMobileAskAIOpen}
        onClose={() => setIsMobileAskAIOpen(false)}
      />

      {/* Mobile Advanced Filters Bottom Sheet (< 768px) */}
      <MobileFilterSheet
        isOpen={isMobileFilterOpen}
        onClose={() => setIsMobileFilterOpen(false)}
      />

      {/* Mobile Fixed Bottom Navigation (< 768px) */}
      <MobileBottomNav />

      {/* Global Modals */}
      <AssetDetailModal />
      <UploadModal />
    </div>
  );
};
