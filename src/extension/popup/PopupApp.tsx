// Main Popup Application Component
// Handles the main interface of the browser extension popup

import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { BookmarkList } from './components/BookmarkList';
import { SearchBar } from './components/SearchBar';
import { TagFilter } from './components/TagFilter';
import { BookmarkDetail } from './components/BookmarkDetail';
import { QuickActions } from './components/QuickActions';
import { Header } from './components/Header';
import { PopupMessageHandler } from './message-handler';
import type { Bookmark, Tag, UserConfig } from '../shared/storage';

interface PopupState {
  bookmarks: Bookmark[];
  tags: Tag[];
  config: UserConfig | null;
  loading: boolean;
  searchQuery: string;
  selectedTags: string[];
  currentPage: number;
}

export const PopupApp: React.FC = () => {
  const navigate = useNavigate();
  // Create a dummy MessageHandler for PopupMessageHandler
  // In popup context, we'll use chrome.runtime.sendMessage instead
  const messageHandler = new PopupMessageHandler(null as any);
  
  const [state, setState] = useState<PopupState>({
    bookmarks: [],
    tags: [],
    config: null,
    loading: true,
    searchQuery: '',
    selectedTags: [],
    currentPage: 1
  });

  // Initialize popup data
  useEffect(() => {
    initializePopup();
  }, []);

  const initializePopup = async () => {
    try {
      setState(prev => ({ ...prev, loading: true }));
      
      // Load user config
      const config = await messageHandler.getUserConfig();
      
      // Load bookmarks and tags
      const [bookmarks, tags] = await Promise.all([
        messageHandler.getBookmarks({ limit: 50, offset: 0 }),
        messageHandler.getTags()
      ]);
      
      setState({
        bookmarks: bookmarks.bookmarks,
        tags,
        config,
        loading: false,
        searchQuery: '',
        selectedTags: [],
        currentPage: 1
      });
    } catch (error) {
      console.error('Failed to initialize popup:', error);
      setState(prev => ({ ...prev, loading: false }));
    }
  };

  // Handle search
  const handleSearch = async (query: string) => {
    setState(prev => ({ ...prev, searchQuery: query, loading: true }));
    
    try {
      const result = await messageHandler.searchBookmarks({
        query,
        tags: state.selectedTags,
        limit: 50,
        offset: 0
      });
      
      setState(prev => ({
        ...prev,
        bookmarks: result.bookmarks,
        loading: false,
        currentPage: 1
      }));
    } catch (error) {
      console.error('Search failed:', error);
      setState(prev => ({ ...prev, loading: false }));
    }
  };

  // Handle tag filter
  const handleTagFilter = async (tagIds: string[]) => {
    setState(prev => ({ ...prev, selectedTags: tagIds, loading: true }));
    
    try {
      const result = await messageHandler.searchBookmarks({
        query: state.searchQuery,
        tags: tagIds,
        limit: 50,
        offset: 0
      });
      
      setState(prev => ({
        ...prev,
        bookmarks: result.bookmarks,
        loading: false,
        currentPage: 1
      }));
    } catch (error) {
      console.error('Tag filter failed:', error);
      setState(prev => ({ ...prev, loading: false }));
    }
  };

  // Handle bookmark actions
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

  const handleBookmarkUpdate = async (bookmark: Bookmark) => {
    try {
      await messageHandler.updateBookmark(bookmark.id, {
        title: bookmark.title,
        description: bookmark.description,
        tags: bookmark.tags
      });
      
      setState(prev => ({
        ...prev,
        bookmarks: prev.bookmarks.map(b => 
          b.id === bookmark.id ? bookmark : b
        )
      }));
    } catch (error) {
      console.error('Failed to update bookmark:', error);
    }
  };

  // Handle current page bookmark
  const handleSaveCurrentPage = async () => {
    try {
      // Get current tab
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab.url || !tab.title) return;
      
      // Extract page content
      const pageData = await messageHandler.extractPageContent(tab.id!);
      
      // Save bookmark
      await messageHandler.saveBookmark({
        url: tab.url,
        title: tab.title,
        content: pageData.content,
        description: pageData.description,
        favicon: pageData.favicon,
        tags: [],
        notes: ''
      });
      
      // Refresh bookmarks
      await initializePopup();
    } catch (error) {
      console.error('Failed to save current page:', error);
    }
  };

  if (state.loading && state.bookmarks.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gray-50">
      <Header 
        config={state.config}
        onSettingsClick={() => chrome.runtime.openOptionsPage()}
      />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Routes>
          <Route path="/" element={
            <>
              <div className="p-4 space-y-4 border-b bg-white">
                <SearchBar 
                  value={state.searchQuery}
                  onChange={handleSearch}
                  placeholder="Search bookmarks..."
                />
                
                <TagFilter 
                  tags={state.tags}
                  selectedTags={state.selectedTags}
                  onChange={handleTagFilter}
                />
                
                <QuickActions 
                  onSaveCurrentPage={handleSaveCurrentPage}
                  onOpenOptions={() => chrome.runtime.openOptionsPage()}
                />
              </div>
              
              <div className="flex-1 overflow-auto">
                <BookmarkList 
                  bookmarks={state.bookmarks}
                  loading={state.loading}
                  onBookmarkClick={(bookmark) => navigate(`/bookmark/${bookmark.id}`)}
                  onBookmarkDelete={handleBookmarkDelete}
                />
              </div>
            </>
          } />
          
          <Route path="/bookmark/:id" element={
            <BookmarkDetail 
              bookmarks={state.bookmarks}
              tags={state.tags}
              onBack={() => navigate('/')}
              onUpdate={handleBookmarkUpdate}
              onDelete={handleBookmarkDelete}
            />
          } />
        </Routes>
      </div>
    </div>
  );
};

export default PopupApp;