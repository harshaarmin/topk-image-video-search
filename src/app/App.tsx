import React from 'react';
import { RouterProvider } from 'react-router-dom';
import { router } from './router';
import { LibraryProvider } from '../context/LibraryContext';
import { VideoLibraryProvider } from '../context/VideoLibraryContext';
import { ToastProvider } from '../context/ToastContext';

export const App: React.FC = () => {
  return (
    <ToastProvider>
      <LibraryProvider>
        <VideoLibraryProvider>
          <RouterProvider router={router} />
        </VideoLibraryProvider>
      </LibraryProvider>
    </ToastProvider>
  );
};

export default App;
