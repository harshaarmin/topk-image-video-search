import React from 'react';
import { VideoSearchBar } from '../components/video/VideoSearchBar';
import { VideoGrid } from '../components/video/VideoGrid';
import { VideoSelectionToolbar } from '../components/video/VideoSelectionToolbar';

export const VideoLibraryPage: React.FC = () => {
  return (
    <div className="flex-1 px-3 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6 flex flex-col min-h-0">
      <VideoSearchBar />
      <div className="flex-1 min-h-0">
        <VideoGrid />
      </div>
      <VideoSelectionToolbar />
    </div>
  );
};
