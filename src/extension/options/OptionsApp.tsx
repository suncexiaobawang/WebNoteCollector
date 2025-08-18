// Main Options Application Component
// Handles the settings and configuration interface

import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { GeneralSettings } from './components/GeneralSettings';
import { TagManagement } from './components/TagManagement';
import { BookmarkManager } from './components/BookmarkManager';
import { DataManagement } from './components/DataManagement';
import { AISettings } from './components/AISettings';
import { About } from './components/About';
import { Welcome } from './components/Welcome';
import { OptionsMessageHandler } from './message-handler';
import type { UserConfig, Bookmark, Tag } from '../shared/storage';

interface OptionsState {
  config: UserConfig | null;
  bookmarks: Bookmark[];
  tags: Tag[];
  loading: boolean;
  saving: boolean;
  showWelcome: boolean;
}

export const OptionsApp: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const messageHandler = new OptionsMessageHandler();
  
  const [state, setState] = useState<OptionsState>({
    config: null,
    bookmarks: [],
    tags: [],
    loading: true,
    saving: false,
    showWelcome: false
  });

  // Initialize options data
  useEffect(() => {
    initializeOptions();
    checkFirstTimeUser();
  }, []);

  // Handle navigation from external sources
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data.type === 'NAVIGATE_TO_EXPORT') {
        navigate('/data');
      }
    };
    
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [navigate]);

  const initializeOptions = async () => {
    try {
      setState(prev => ({ ...prev, loading: true }));
      
      // Load all data
      const [config, bookmarks, tags] = await Promise.all([
        messageHandler.getUserConfig(),
        messageHandler.getAllBookmarks(),
        messageHandler.getAllTags()
      ]);
      
      setState(prev => ({
        ...prev,
        config,
        bookmarks,
        tags,
        loading: false
      }));
    } catch (error) {
      console.error('Failed to initialize options:', error);
      setState(prev => ({ ...prev, loading: false }));
    }
  };

  const checkFirstTimeUser = async () => {
    try {
      const hasSeenWelcome = await chrome.storage.local.get(['hasSeenWelcome']);
      if (!hasSeenWelcome.hasSeenWelcome) {
        setState(prev => ({ ...prev, showWelcome: true }));
      }
    } catch (error) {
      console.error('Failed to check first time user:', error);
    }
  };

  const handleWelcomeComplete = async () => {
    try {
      await chrome.storage.local.set({ hasSeenWelcome: true });
      setState(prev => ({ ...prev, showWelcome: false }));
    } catch (error) {
      console.error('Failed to save welcome completion:', error);
    }
  };

  // Handle config updates
  const handleConfigUpdate = async (updates: Partial<UserConfig>) => {
    if (!state.config) return;
    
    setState(prev => ({ ...prev, saving: true }));
    
    try {
      const newConfig = { ...state.config, ...updates };
      await messageHandler.updateUserConfig(newConfig);
      
      setState(prev => ({
        ...prev,
        config: newConfig,
        saving: false
      }));
    } catch (error) {
      console.error('Failed to update config:', error);
      setState(prev => ({ ...prev, saving: false }));
    }
  };

  // Handle bookmark operations
  const handleBookmarkUpdate = async (bookmarkId: string, updates: Partial<Bookmark>) => {
    setState(prev => ({ ...prev, saving: true }));
    try {
      // Update bookmark in storage
      await messageHandler.updateBookmark(bookmarkId, updates);
      
      // Update local state
      setState(prev => ({
        ...prev,
        bookmarks: prev.bookmarks.map(b => 
          b.id === bookmarkId ? { ...b, ...updates } : b
        ),
        saving: false
      }));
    } catch (error) {
      console.error('Failed to update bookmark:', error);
      setState(prev => ({ ...prev, saving: false }));
    }
  };

  const handleBookmarkDelete = async (bookmarkId: string) => {
    try {
      await messageHandler.deleteBookmark(bookmarkId);
      
      setState(prev => ({
        ...prev,
        bookmarks: prev.bookmarks.filter(b => b.id !== bookmarkId)
      }));
    } catch (error) {
      console.error('Failed to delete bookmark:', error);
    }
  };

  const handleBulkBookmarkDelete = async (bookmarkIds: string[]) => {
    try {
      await Promise.all(bookmarkIds.map(id => messageHandler.deleteBookmark(id)));
      
      setState(prev => ({
        ...prev,
        bookmarks: prev.bookmarks.filter(b => !bookmarkIds.includes(b.id))
      }));
    } catch (error) {
      console.error('Failed to delete bookmarks:', error);
    }
  };

  // Handle tag operations
  const handleTagCreate = async (name: string, color?: string): Promise<Tag> => {
    setState(prev => ({ ...prev, saving: true }));
    try {
      const newTag = await messageHandler.saveTag({ name, color });
      if (!newTag) {
        throw new Error('Failed to create tag');
      }
      setState(prev => ({
        ...prev,
        tags: [...prev.tags, newTag]
      }));
      return newTag;
    } catch (error) {
      console.error('Failed to create tag:', error);
      throw error;
    } finally {
      setState(prev => ({ ...prev, saving: false }));
    }
  };

  const handleTagUpdate = async (tagId: string, updates: { name?: string; color?: string }) => {
    try {
      await messageHandler.updateTag(tagId, updates);
      
      setState(prev => ({
        ...prev,
        tags: prev.tags.map(t => 
          t.id === tagId ? { ...t, ...updates } : t
        )
      }));
    } catch (error) {
      console.error('Failed to update tag:', error);
    }
  };

  const handleTagDelete = async (tagId: string) => {
    try {
      await messageHandler.deleteTag(tagId);
      
      setState(prev => ({
        ...prev,
        tags: prev.tags.filter(t => t.id !== tagId),
        bookmarks: prev.bookmarks.map(b => ({
          ...b,
          tags: b.tags?.filter(tagName => tagName !== tagId) || []
        }))
      }));
    } catch (error) {
      console.error('Failed to delete tag:', error);
    }
  };

  // Handle data operations
  const handleDataExport = async () => {
    try {
      const exportData = {
        bookmarks: state.bookmarks,
        tags: state.tags,
        config: state.config,
        exportDate: new Date().toISOString(),
        version: '1.0.0'
      };
      
      const blob = new Blob([JSON.stringify(exportData, null, 2)], {
        type: 'application/json'
      });
      
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `webnote-collector-export-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to export data:', error);
      throw error;
    }
  };

  const handleDataImport = async (data: { bookmarks: Bookmark[]; tags: Tag[] }) => {
    setState(prev => ({ ...prev, saving: true }));
    try {
      await messageHandler.importData(data);
      // Reload data after import
      await initializeOptions();
    } catch (error) {
      console.error('Failed to import data:', error);
    } finally {
      setState(prev => ({ ...prev, saving: false }));
    }
  };

  if (state.loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">加载中...</p>
        </div>
      </div>
    );
  }

  // Show welcome page for first-time users
  if (state.showWelcome) {
    return <Welcome onComplete={handleWelcomeComplete} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <Sidebar 
        currentPath={location.pathname}
        onNavigate={navigate}
        config={state.config}
      />
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Routes>
          <Route path="/" element={
            <GeneralSettings 
              config={state.config}
              onConfigUpdate={handleConfigUpdate}
              saving={state.saving}
            />
          } />
          
          <Route path="/tags" element={
            <TagManagement
              tags={state.tags}
              onTagCreate={handleTagCreate}
              onTagUpdate={handleTagUpdate}
              onTagDelete={handleTagDelete}
            />
          } />
          
          <Route path="/bookmarks" element={
            <BookmarkManager 
              bookmarks={state.bookmarks}
              tags={state.tags}
              onBookmarkUpdate={handleBookmarkUpdate}
              onBookmarkDelete={handleBookmarkDelete}
              onBulkDelete={handleBulkBookmarkDelete}
            />
          } />
          
          <Route path="/ai" element={
            <AISettings
                config={state.config || {
                  id: 'default',
                  userType: 'free',
                  preferences: {
                    autoTag: true,
                    theme: 'light',
                    viewMode: 'grid',
                    showFloatingButton: true
                  },
                  createdAt: new Date()
                }}
                onConfigUpdate={handleConfigUpdate}
              />
          } />
          
          <Route path="/data" element={
            <DataManagement 
              bookmarks={state.bookmarks}
              tags={state.tags}
              onExportData={handleDataExport}
              onImportData={handleDataImport}
            />
          } />
          
          <Route path="/about" element={<About />} />
        </Routes>
      </div>
    </div>
  );
};

export default OptionsApp