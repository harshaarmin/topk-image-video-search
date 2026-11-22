import React from 'react';
import { RouterProvider } from 'react-router-dom';
import { router } from './router';
import { LibraryProvider } from '../context/LibraryContext';

export const App: React.FC = () => {
  return (
    <LibraryProvider>
      <RouterProvider router={router} />
    </LibraryProvider>
  );
};

export default App;
