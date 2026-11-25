import React from 'react';
import { VideoSearchBar } from '../components/video/VideoSearchBar';
import { VideoGrid } from '../components/video/VideoGrid';
import { VideoSelectionToolbar } from '../components/video/VideoSelectionToolbar';

export const VideoLibraryPage: React.FC = () => {
  return (
    <div className="library-page library-page--videos content-canvas flex-1 px-4 sm:px-6 py-5 sm:py-7 flex flex-col min-h-full">
      <div className="flex-1 space-y-5 sm:space-y-7">
        <VideoSearchBar />
        <VideoGrid />
      </div>
      <VideoSelectionToolbar />
    </div>
  );
};
