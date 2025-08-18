// BookmarkManager Component for Options
// Handles bookmark viewing, editing, and bulk operations

import React, { useState, useMemo } from 'react';
import type { Bookmark, Tag } from '../../shared/storage';

interface BookmarkManagerProps {
  bookmarks: Bookmark[];
  tags: Tag[];
  onBookmarkUpdate: (bookmarkId: string, updates: Partial<Bookmark>) => Promise<void>;
  onBookmarkDelete: (bookmarkId: string) => Promise<void>;
  onBulkDelete: (bookmarkIds: string[]) => Promise<void>;
}

interface EditingBookmark {
  id: string;
  title: string;
  notes: string;
  tags: string[];
}

type SortOption = 'date' | 'title' | 'website';
type ViewMode = 'grid' | 'list';

export const BookmarkManager: React.FC<BookmarkManagerProps> = ({
  bookmarks,
  tags,
  onBookmarkUpdate,
  onBookmarkDelete,
  onBulkDelete
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>('date');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [selectedBookmarks, setSelectedBookmarks] = useState<string[]>([]);
  const [editingBookmark, setEditingBookmark] = useState<EditingBookmark | null>(null);
  const [deletingBookmarkId, setDeletingBookmarkId] = useState<string | null>(null);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);

  // Filter and sort bookmarks
  const filteredBookmarks = useMemo(() => {
    let filtered = bookmarks.filter(bookmark => {
      const matchesSearch = bookmark.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           bookmark.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           bookmark.url.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesTags = selectedTags.length === 0 || 
                         selectedTags.some(tagId => bookmark.tags.includes(tagId));
      
      return matchesSearch && matchesTags;
    });

    // Sort bookmarks
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'title':
          return a.title.localeCompare(b.title);
        case 'website':
          return new URL(a.url).hostname.localeCompare(new URL(b.url).hostname);
        case 'date':
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

    return filtered;
  }, [bookmarks, searchQuery, selectedTags, sortBy]);

  const handleSelectBookmark = (bookmarkId: string) => {
    setSelectedBookmarks(prev => 
      prev.includes(bookmarkId)
        ? prev.filter(id => id !== bookmarkId)
        : [...prev, bookmarkId]
    );
  };

  const handleSelectAll = () => {
    if (selectedBookmarks.length === filteredBookmarks.length) {
      setSelectedBookmarks([]);
    } else {
      setSelectedBookmarks(filteredBookmarks.map(b => b.id));
    }
  };

  const handleEditBookmark = (bookmark: Bookmark) => {
    setEditingBookmark({
      id: bookmark.id,
      title: bookmark.title,
      notes: bookmark.description || '',
      tags: bookmark.tags
    });
  };

  const handleSaveEdit = async () => {
    if (!editingBookmark) return;

    try {
      await onBookmarkUpdate(editingBookmark.id, {
        title: editingBookmark.title,
        description: editingBookmark.notes,
        tags: editingBookmark.tags
      });
      setEditingBookmark(null);
    } catch (error) {
      console.error('Failed to update bookmark:', error);
    }
  };

  const handleCancelEdit = () => {
    setEditingBookmark(null);
  };

  const handleDeleteBookmark = async (bookmarkId: string) => {
    setDeletingBookmarkId(bookmarkId);
    try {
      await onBookmarkDelete(bookmarkId);
      setSelectedBookmarks(prev => prev.filter(id => id !== bookmarkId));
    } catch (error) {
      console.error('Failed to delete bookmark:', error);
    } finally {
      setDeletingBookmarkId(null);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedBookmarks.length === 0) return;

    setIsBulkDeleting(true);
    try {
      await onBulkDelete(selectedBookmarks);
      setSelectedBookmarks([]);
    } catch (error) {
      console.error('Failed to bulk delete bookmarks:', error);
    } finally {
      setIsBulkDeleting(false);
    }
  };

  const handleTagToggle = (tagId: string) => {
    setSelectedTags(prev => 
      prev.includes(tagId)
        ? prev.filter(id => id !== tagId)
        : [...prev, tagId]
    );
  };

  const getTagById = (tagId: string) => tags.find(tag => tag.id === tagId);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const truncateText = (text: string, maxLength: number) => {
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Bookmark Manager</h1>
        <p className="text-gray-600 mt-2">View and manage all your bookmarks</p>
      </div>

      {/* Filters and Controls */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search bookmarks..."
              className="form-input w-full"
            />
          </div>

          {/* Sort */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Sort by</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="form-select w-full"
            >
              <option value="date">Date Created</option>
              <option value="title">Title</option>
              <option value="website">Website</option>
            </select>
          </div>

          {/* View Mode */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">View</label>
            <div className="flex space-x-2">
              <button
                onClick={() => setViewMode('grid')}
                className={`px-3 py-2 rounded text-sm font-medium ${
                  viewMode === 'grid' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'
                }`}
              >
                Grid
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`px-3 py-2 rounded text-sm font-medium ${
                  viewMode === 'list' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'
                }`}
              >
                List
              </button>
            </div>
          </div>
        </div>

        {/* Tag Filter */}
        {tags.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Tags</label>
            <div className="flex flex-wrap gap-2">
              {tags.map(tag => (
                <button
                  key={tag.id}
                  onClick={() => handleTagToggle(tag.id)}
                  className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                    selectedTags.includes(tag.id)
                      ? 'text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                  style={{
                    backgroundColor: selectedTags.includes(tag.id) ? tag.color : undefined
                  }}
                >
                  {tag.name}
                </button>
              ))}
              {selectedTags.length > 0 && (
                <button
                  onClick={() => setSelectedTags([])}
                  className="text-sm text-gray-500 hover:text-gray-700"
                >
                  Clear all
                </button>
              )}
            </div>
          </div>
        )}

        {/* Bulk Actions */}
        {filteredBookmarks.length > 0 && (
          <div className="flex items-center justify-between pt-4 border-t border-gray-200">
            <div className="flex items-center space-x-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={selectedBookmarks.length === filteredBookmarks.length}
                  onChange={handleSelectAll}
                  className="form-checkbox"
                />
                <span className="ml-2 text-sm text-gray-700">
                  Select all ({filteredBookmarks.length})
                </span>
              </label>
              {selectedBookmarks.length > 0 && (
                <span className="text-sm text-gray-500">
                  {selectedBookmarks.length} selected
                </span>
              )}
            </div>
            {selectedBookmarks.length > 0 && (
              <button
                onClick={handleBulkDelete}
                disabled={isBulkDeleting}
                className="btn-danger"
              >
                {isBulkDeleting ? (
                  <>
                    <div className="loading-spinner w-4 h-4 mr-2"></div>
                    Deleting...
                  </>
                ) : (
                  `Delete ${selectedBookmarks.length} bookmarks`
                )}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Bookmarks List */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6">
          {filteredBookmarks.length === 0 ? (
            <div className="text-center py-12">
              <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
              </svg>
              <p className="text-gray-500">
                {searchQuery || selectedTags.length > 0 ? 'No bookmarks match your filters' : 'No bookmarks found'}
              </p>
            </div>
          ) : (
            <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
              {filteredBookmarks.map(bookmark => (
                <div key={bookmark.id} className={`border border-gray-200 rounded-lg p-4 ${
                  viewMode === 'list' ? 'flex items-center space-x-4' : ''
                }`}>
                  {editingBookmark?.id === bookmark.id ? (
                    <div className="space-y-4 flex-1">
                      <input
                        type="text"
                        value={editingBookmark.title}
                        onChange={(e) => setEditingBookmark({ ...editingBookmark, title: e.target.value })}
                        className="form-input w-full"
                        placeholder="Bookmark title"
                      />
                      <textarea
                        value={editingBookmark.notes}
                        onChange={(e) => setEditingBookmark({ ...editingBookmark, notes: e.target.value })}
                        className="form-textarea w-full"
                        rows={3}
                        placeholder="Notes (optional)"
                      />
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Tags</label>
                        <div className="flex flex-wrap gap-2">
                          {tags.map(tag => (
                            <button
                              key={tag.id}
                              onClick={() => {
                                const newTags = editingBookmark.tags.includes(tag.id)
                                  ? editingBookmark.tags.filter(id => id !== tag.id)
                                  : [...editingBookmark.tags, tag.id];
                                setEditingBookmark({ ...editingBookmark, tags: newTags });
                              }}
                              className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                                editingBookmark.tags.includes(tag.id)
                                  ? 'text-white'
                                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                              }`}
                              style={{
                                backgroundColor: editingBookmark.tags.includes(tag.id) ? tag.color : undefined
                              }}
                            >
                              {tag.name}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button onClick={handleSaveEdit} className="btn-primary text-sm">
                          Save
                        </button>
                        <button onClick={handleCancelEdit} className="btn-secondary text-sm">
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className={viewMode === 'list' ? 'flex items-center mr-4' : 'mb-3'}>
                        <input
                          type="checkbox"
                          checked={selectedBookmarks.includes(bookmark.id)}
                          onChange={() => handleSelectBookmark(bookmark.id)}
                          className="form-checkbox"
                        />
                      </div>
                      <div className="flex-1 space-y-3">
                        <div>
                          <h3 className="font-medium text-gray-900 hover:text-blue-600">
                            <a href={bookmark.url} target="_blank" rel="noopener noreferrer">
                              {truncateText(bookmark.title, viewMode === 'list' ? 60 : 40)}
                            </a>
                          </h3>
                          <p className="text-sm text-gray-500">
                            {new URL(bookmark.url).hostname}
                          </p>
                        </div>
                        {bookmark.description && (
                        <p className="text-gray-600 text-sm mt-2">
                          {truncateText(bookmark.description, viewMode === 'list' ? 100 : 80)}
                        </p>
                      )}
                        {bookmark.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {bookmark.tags.map(tagId => {
                              const tag = getTagById(tagId);
                              return tag ? (
                                <span
                                  key={tagId}
                                  className="inline-flex items-center px-2 py-1 rounded text-xs font-medium text-white"
                                  style={{ backgroundColor: tag.color }}
                                >
                                  {tag.name}
                                </span>
                              ) : null;
                            })}
                          </div>
                        )}
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <span>{formatDate(bookmark.createdAt.toISOString())}</span>
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => handleEditBookmark(bookmark)}
                              className="text-blue-600 hover:text-blue-800"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteBookmark(bookmark.id)}
                              disabled={deletingBookmarkId === bookmark.id}
                              className="text-red-600 hover:text-red-800"
                            >
                              {deletingBookmarkId === bookmark.id ? 'Deleting...' : 'Delete'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookmarkManager;