import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { MobileHeader } from './MobileHeader';
import { MobileBottomNav } from './MobileBottomNav';
import { AskAIPanel } from '../ai-assistant/AskAIPanel';
import { MobileAskAISheet } from '../ai-assistant/MobileAskAISheet';
import { MobileFilterSheet } from '../filters/MobileFilterSheet';
import { AssetDetailModal } from '../gallery/AssetDetailModal';
import { UploadModal } from '../upload/UploadModal';
import { useLibrary } from '../../context/LibraryContext';
import { X, Sparkles } from 'lucide-react';

export const AppLayout: React.FC = () => {
  const {
    isAiPanelOpen,
    setIsAiPanelOpen,
    isSidebarOpen,
    setIsSidebarOpen
  } = useLibrary();

  const [isMobileAskAIOpen, setIsMobileAskAIOpen] = useState(false);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#0b0c0e] text-[#ededed]">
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
        <div className="hidden md:block">
          <Header />
        </div>

        {/* Mobile Header (< 768px) - Fixed Top Bar + Search & Filter Section */}
        <MobileHeader onOpenFilters={() => setIsMobileFiltersOpen(true)} />

        {/* Page Content Viewport */}
        <main className="flex-1 overflow-y-auto pb-16 md:pb-0 flex flex-col">
          <Outlet />
        </main>
      </div>

      {/* Floating Ask AI Button for Mobile (< 768px) */}
      {!isMobileAskAIOpen && (
        <button
          onClick={() => setIsMobileAskAIOpen(true)}
          className="md:hidden fixed bottom-20 right-4 z-40 flex items-center gap-2 px-4 py-3 rounded-full bg-[#FF5500] hover:bg-[#ff6a1a] text-white font-bold text-[13.5px] shadow-[0_0_24px_rgba(255,85,0,0.45)] active:scale-95 transition-all cursor-pointer"
          title="Open Ask AI"
        >
          <Sparkles className="w-4 h-4 text-white fill-white animate-pulse" />
          <span>Ask AI</span>
        </button>
      )}

      {/* Floating Ask AI Button for Tablet & Desktop (>= 768px when panel is closed) */}
      {!isAiPanelOpen && (
        <button
          onClick={() => setIsAiPanelOpen(true)}
          className="hidden md:flex fixed bottom-6 right-6 z-40 items-center gap-3 px-5 py-3.5 rounded-full bg-[#FF5500] hover:bg-[#ff6a1a] text-white font-bold text-[14px] shadow-[0_0_28px_rgba(255,85,0,0.45)] hover:shadow-[0_0_40px_rgba(255,85,0,0.65)] hover:scale-105 active:scale-95 transition-all cursor-pointer group"
          title="Open Ask AI Retrieval"
        >
          <Sparkles className="w-5 h-5 text-white fill-white group-hover:rotate-12 transition-transform" />
          <span>Ask AI</span>
        </button>
      )}

      {/* Permanent Desktop Right AI Panel (>= 1180px) */}
      <div className="hidden xl:block shrink-0 h-full">
        <AskAIPanel />
      </div>

      {/* Slide-over Ask AI Drawer for Tablet/Laptop (< 1180px, >= 768px) */}
      {isAiPanelOpen && (
        <div className="hidden md:flex xl:hidden fixed inset-0 z-50 justify-end">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsAiPanelOpen(false)}
          />
          <div className="relative z-10 w-84 h-full shadow-2xl animate-slide-left">
            <AskAIPanel />
          </div>
        </div>
      )}

      {/* Mobile Ask AI Bottom Sheet (< 768px) */}
      <MobileAskAISheet
        isOpen={isMobileAskAIOpen}
        onClose={() => setIsMobileAskAIOpen(false)}
      />

      {/* Mobile Advanced Filters Bottom Sheet (< 768px) */}
      <MobileFilterSheet
        isOpen={isMobileFiltersOpen}
        onClose={() => setIsMobileFiltersOpen(false)}
      />

      {/* Mobile Fixed Bottom Navigation (< 768px) */}
      <MobileBottomNav />

      {/* Global Modals */}
      <AssetDetailModal />
      <UploadModal />
    </div>
  );
};
