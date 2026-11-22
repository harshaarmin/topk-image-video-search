import React from 'react';
import { SearchBar } from '../components/search/SearchBar';
import { ImageGrid } from '../components/gallery/ImageGrid';

export const LibraryPage: React.FC = () => {
  return (
    <div className="flex-1 px-3 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6">
      <SearchBar />
      <ImageGrid />
    </div>
  );
};
