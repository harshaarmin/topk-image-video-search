import React from 'react';
import { SearchBar } from '../components/search/SearchBar';
import { ImageGrid } from '../components/gallery/ImageGrid';
import { SelectionToolbar } from '../components/gallery/SelectionToolbar';

export const LibraryPage: React.FC = () => {
  return (
    <div className="library-page library-page--images content-canvas flex-1 px-4 sm:px-6 py-5 sm:py-7 space-y-5 sm:space-y-7">
      <SearchBar />
      <ImageGrid />
      <SelectionToolbar />
    </div>
  );
};
