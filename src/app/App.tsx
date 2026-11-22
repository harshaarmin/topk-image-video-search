import React from 'react';
import { RouterProvider } from 'react-router-dom';
import { router } from './router';
import { LibraryProvider } from '../context/LibraryContext';
import { VideoLibraryProvider } from '../context/VideoLibraryContext';

export const App: React.FC = () => {
  return (
    <LibraryProvider>
      <VideoLibraryProvider>
        <RouterProvider router={router} />
      </VideoLibraryProvider>
    </LibraryProvider>
  );
};

export default App;
