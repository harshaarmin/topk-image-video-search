import React from 'react';
import { RouterProvider } from 'react-router-dom';
import { router } from './router';
import { LibraryProvider } from '../context/LibraryContext';
import { VideoLibraryProvider } from '../context/VideoLibraryContext';
import { ToastProvider } from '../context/ToastContext';
import { ThemeProvider } from '../context/ThemeContext';

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <ToastProvider>
        <LibraryProvider>
          <VideoLibraryProvider>
            <RouterProvider router={router} />
          </VideoLibraryProvider>
        </LibraryProvider>
      </ToastProvider>
    </ThemeProvider>
  );
};

export default App;
