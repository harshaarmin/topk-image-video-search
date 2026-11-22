import React from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout';
import { LibraryPage } from '../pages/LibraryPage';
import { VideoLibraryPage } from '../pages/VideoLibraryPage';
import { VideoDetailPage } from '../pages/VideoDetailPage';
import { CollectionsPage } from '../pages/CollectionsPage';
import { CollectionDetailPage } from '../pages/CollectionDetailPage';
import { ActivityPage } from '../pages/ActivityPage';
import { SettingsPage } from '../pages/SettingsPage';
import { FavoritesPage } from '../pages/FavoritesPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: <Navigate to="/library" replace />
      },
      {
        path: 'library',
        element: <LibraryPage />
      },
      {
        path: 'video-library',
        element: <VideoLibraryPage />
      },
      {
        path: 'video-library/:videoId',
        element: <VideoDetailPage />
      },
      {
        path: 'collections',
        element: <CollectionsPage />
      },
      {
        path: 'collections/:collectionId',
        element: <CollectionDetailPage />
      },
      {
        path: 'favorites',
        element: <FavoritesPage />
      },
      {
        path: 'activity',
        element: <ActivityPage />
      },
      {
        path: 'settings',
        element: <SettingsPage />
      },
      {
        path: 'asset/:assetId',
        element: <LibraryPage />
      },
      {
        path: '*',
        element: <Navigate to="/library" replace />
      }
    ]
  }
]);
