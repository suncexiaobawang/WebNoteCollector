// BookmarkDetail Component for Popup
// Displays detailed view of a single bookmark with editing capabilities

import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import type { Bookmark, Tag } from '../../shared/storage';

interface BookmarkDetailProps {
  bookmarks: Bookmark[];
  tags: Tag[];
  onBack: () => void;
  onUpdate: (bookmark: Bookmark) => void;
  onDelete: (bookmarkId: string) => void;
}

export const BookmarkDetail: React.FC<BookmarkDetailProps> = ({
  bookmarks,
  tags,
  onBack,
  onUpdate,
  onDelete
}) => {
  const { id } = useParams<{ id: string }>();
  const [bookmark, setBookmark] = useState<Bookmark | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    title: '',
    notes: '',
    tags: [] as Tag[]
  });
  const [isSaving, setIsSaving] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Find bookmark by ID
  useEffect(() => {
    const foundBookmark = bookmarks.find(b => b.id === id);
    if (foundBookmark) {
      setBookmark(foundBookmark);
      setEditForm({
        title: foundBookmark.title,
        notes: foundBookmark.description || '',
        tags: foundBookmark.tags.map(tagName => ({ 
        id: tagName.toLowerCase().replace(/\s+/g, '-'),
        name: tagName,
        color: '#3b82f6',
        category: 'general',
        createdAt: new Date(),
        updatedAt: new Date()
      })) || []
      });
    }
  }, [id, bookmarks]);

  if (!bookmark) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <p className="text-gray-500 mb-4">Bookmark not found</p>
          <button onClick={onBack} className="btn-primary">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const handleSave = async () => {
    if (isSaving) return;
    
    setIsSaving(true);
    try {
      const updatedBookmark = {
          ...bookmark,
          title: editForm.title.trim(),
          description: editForm.notes.trim(),
          tags: editForm.tags.map(tag => tag.name),
          updatedAt: new Date()
        };
      
      await onUpdate(updatedBookmark);
      setBookmark(updatedBookmark);
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to update bookmark:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setEditForm({
      title: bookmark.title,
      notes: bookmark.description || '',
      tags: bookmark.tags.map(tagName => ({ 
        id: tagName.toLowerCase().replace(/\s+/g, '-'),
        name: tagName,
        color: '#3b82f6',
        category: 'general',
        createdAt: new Date(),
        updatedAt: new Date()
      })) || []
    });
    setIsEditing(false);
  };

  const handleDelete = async () => {
    try {
      await onDelete(bookmark.id);
      onBack();
    } catch (error) {
      console.error('Failed to delete bookmark:', error);
    }
  };

  const handleTagToggle = (tag: Tag) => {
    const isSelected = editForm.tags.some(t => t.id === tag.id);
    if (isSelected) {
      setEditForm(prev => ({
        ...prev,
        tags: prev.tags.filter(t => t.id !== tag.id)
      }));
    } else {
      setEditForm(prev => ({
        ...prev,
        tags: [...prev.tags, tag]
      }));
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-800"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          <span>Back</span>
        </button>
        
        <div className="flex items-center space-x-2">
          {!isEditing ? (
            <>
              <button
                onClick={() => setIsEditing(true)}
                className="btn-secondary text-sm"
              >
                Edit
              </button>
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="btn-icon text-gray-400 hover:text-red-600"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </>
          ) : (
            <>
              <button
                onClick={handleCancel}
                className="btn-secondary text-sm"
                disabled={isSaving}
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="btn-primary text-sm"
                disabled={isSaving || !editForm.title.trim()}
              >
                {isSaving ? 'Saving...' : 'Save'}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-4 space-y-6">
        {/* Title and URL */}
        <div>
          {isEditing ? (
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Title</label>
              <input
                type="text"
                value={editForm.title}
                onChange={(e) => setEditForm(prev => ({ ...prev, title: e.target.value }))}
                className="search-input"
                placeholder="Bookmark title"
              />
            </div>
          ) : (
            <div>
              <div className="flex items-center space-x-2 mb-2">
                {bookmark.favicon && (
                  <img 
                    src={bookmark.favicon} 
                    alt="" 
                    className="w-5 h-5 flex-shrink-0"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                )}
                <h1 className="text-lg font-semibold text-gray-900">{bookmark.title}</h1>
              </div>
              
              <a
                href={bookmark.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-blue-600 hover:text-blue-800 flex items-center space-x-1"
              >
                <span className="break-all">{bookmark.url}</span>
                <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
            </div>
          )}
        </div>

        {/* Description */}
        {bookmark.description && (
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-2">Description</h3>
            <p className="text-sm text-gray-600">{bookmark.description}</p>
          </div>
        )}

        {/* Tags */}
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-2">Tags</h3>
          {isEditing ? (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {editForm.tags.map((tag) => (
                  <span key={tag.id} className="tag-chip selected">
                    {tag.name}
                    <button
                      onClick={() => handleTagToggle(tag)}
                      className="ml-1 text-blue-600 hover:text-blue-800"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              
              <div>
                <p className="text-xs text-gray-500 mb-2">Available tags:</p>
                <div className="flex flex-wrap gap-2 max-h-32 overflow-auto">
                  {tags
                    .filter(tag => !editForm.tags.some(t => t.id === tag.id))
                    .map((tag) => (
                      <button
                        key={tag.id}
                        onClick={() => handleTagToggle(tag)}
                        className="tag-chip clickable"
                      >
                        {tag.name}
                      </button>
                    ))
                  }
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {bookmark.tags && bookmark.tags.length > 0 ? (
                bookmark.tags.map((tagName, index) => (
                  <span key={index} className="tag-chip">
                    {tagName}
                  </span>
                ))
              ) : (
                <p className="text-sm text-gray-500">No tags</p>
              )}
            </div>
          )}
        </div>

        {/* Notes */}
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-2">Notes</h3>
          {isEditing ? (
            <textarea
              value={editForm.notes}
              onChange={(e) => setEditForm(prev => ({ ...prev, notes: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
              rows={4}
              placeholder="Add your notes here..."
            />
          ) : (
            <div>
              {bookmark.description ? (
                <p className="text-sm text-gray-600 whitespace-pre-wrap">{bookmark.description}</p>
              ) : (
                <p className="text-sm text-gray-500 italic">No notes</p>
              )}
            </div>
          )}
        </div>

        {/* Content Preview */}
        {bookmark.content && (
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-2">Content Preview</h3>
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 max-h-40 overflow-auto">
              <p className="text-sm text-gray-600">
                {bookmark.content.length > 500 
                  ? bookmark.content.substring(0, 500) + '...' 
                  : bookmark.content
                }
              </p>
            </div>
          </div>
        )}

        {/* Metadata */}
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
          <h3 className="text-sm font-medium text-gray-700 mb-2">Information</h3>
          <div className="space-y-1 text-xs text-gray-600">
            <div className="flex justify-between">
              <span>Created:</span>
              <span>{formatDate(bookmark.createdAt.toISOString())}</span>
            </div>
            {bookmark.updatedAt && bookmark.updatedAt !== bookmark.createdAt && (
              <div className="flex justify-between">
                <span>Updated:</span>
                <span>{formatDate(bookmark.updatedAt.toISOString())}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Domain:</span>
              <span>{new URL(bookmark.url).hostname}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Delete Bookmark</h3>
              <p className="text-sm text-gray-600 mb-6">
                Are you sure you want to delete this bookmark? This action cannot be undone.
              </p>
              <div className="flex items-center justify-end space-x-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  className="btn-danger"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookmarkDetail;