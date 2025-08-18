// BookmarkList Component for Popup
// Displays a list of bookmarks with actions

import React, { useState } from 'react';
import type { Bookmark } from '../../shared/storage';

interface BookmarkListProps {
  bookmarks: Bookmark[];
  loading: boolean;
  onBookmarkClick: (bookmark: Bookmark) => void;
  onBookmarkDelete: (bookmarkId: string) => void;
}

export const BookmarkList: React.FC<BookmarkListProps> = ({
  bookmarks,
  loading,
  onBookmarkClick,
  onBookmarkDelete
}) => {
  const [expandedBookmark, setExpandedBookmark] = useState<string | null>(null);
  const [deletingBookmark, setDeletingBookmark] = useState<string | null>(null);

  const handleDeleteClick = async (e: React.MouseEvent, bookmarkId: string) => {
    e.stopPropagation();
    
    if (deletingBookmark === bookmarkId) {
      // Confirm delete
      setDeletingBookmark(null);
      await onBookmarkDelete(bookmarkId);
    } else {
      // Show confirmation
      setDeletingBookmark(bookmarkId);
      
      // Auto-cancel after 3 seconds
      setTimeout(() => {
        setDeletingBookmark(null);
      }, 3000);
    }
  };

  const handleToggleExpand = (e: React.MouseEvent, bookmarkId: string) => {
    e.stopPropagation();
    setExpandedBookmark(expandedBookmark === bookmarkId ? null : bookmarkId);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  if (loading && bookmarks.length === 0) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-center">
          <div className="loading-spinner w-6 h-6 mx-auto mb-2"></div>
          <p className="text-sm text-gray-500">Loading bookmarks...</p>
        </div>
      </div>
    );
  }

  if (bookmarks.length === 0) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-center">
          <svg className="w-12 h-12 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9a2 2 0 00-2 2v5a2 2 0 01-2 2z" />
          </svg>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No bookmarks found</h3>
          <p className="text-sm text-gray-500 mb-4">Start collecting web pages by clicking the "Save Page" button above.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2 p-4">
      {bookmarks.map((bookmark) => {
        const isExpanded = expandedBookmark === bookmark.id;
        const isDeleting = deletingBookmark === bookmark.id;
        
        return (
          <div
            key={bookmark.id}
            className={`bookmark-card transition-all duration-200 ${
              isDeleting ? 'border-red-300 bg-red-50' : ''
            }`}
          >
            {/* Main Content */}
            <div 
              className="cursor-pointer"
              onClick={() => onBookmarkClick(bookmark)}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-1">
                    {bookmark.favicon && (
                      <img 
                        src={bookmark.favicon} 
                        alt="" 
                        className="w-4 h-4 flex-shrink-0"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    )}
                    <h3 className="text-sm font-medium text-gray-900 text-truncate">
                      {bookmark.title}
                    </h3>
                  </div>
                  
                  <p className="text-xs text-gray-500 text-truncate">
                    {new URL(bookmark.url).hostname}
                  </p>
                </div>
                
                <div className="flex items-center space-x-1 ml-2">
                  <button
                    onClick={(e) => handleToggleExpand(e, bookmark.id)}
                    className="btn-icon p-1"
                    title={isExpanded ? 'Collapse' : 'Expand'}
                  >
                    <svg 
                      className={`w-4 h-4 transition-transform duration-200 ${
                        isExpanded ? 'rotate-180' : ''
                      }`} 
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  
                  <button
                    onClick={(e) => handleDeleteClick(e, bookmark.id)}
                    className={`btn-icon p-1 ${
                      isDeleting 
                        ? 'text-red-600 hover:text-red-800' 
                        : 'text-gray-400 hover:text-red-600'
                    }`}
                    title={isDeleting ? 'Click again to confirm delete' : 'Delete bookmark'}
                  >
                    {isDeleting ? (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
              
              {/* Description */}
              {bookmark.description && (
                <p className="text-sm text-gray-600 text-truncate-2 mb-2">
                  {bookmark.description}
                </p>
              )}
              
              {/* Tags */}
              {bookmark.tags && bookmark.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-2">
                  {bookmark.tags.slice(0, 3).map((tagName, index) => (
                    <span key={index} className="tag-chip text-xs">
                      {tagName}
                    </span>
                  ))}
                  {bookmark.tags.length > 3 && (
                    <span className="tag-chip text-xs text-gray-500">
                      +{bookmark.tags.length - 3} more
                    </span>
                  )}
                </div>
              )}
              
              {/* Footer */}
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>{formatDate(bookmark.createdAt.toISOString())}</span>
                {bookmark.description && (
                  <div className="flex items-center space-x-1">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                    </svg>
                    <span>Has description</span>
                  </div>
                )}
              </div>
            </div>
            
            {/* Expanded Content */}
            {isExpanded && (
              <div className="mt-3 pt-3 border-t border-gray-200 slide-up">
                {bookmark.description && (
                  <div className="mb-3">
                    <h4 className="text-xs font-medium text-gray-700 mb-1">Description:</h4>
                    <p className="text-sm text-gray-600">{bookmark.description}</p>
                  </div>
                )}
                
                <div className="flex items-center justify-between">
                  <a
                    href={bookmark.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-600 hover:text-blue-800 flex items-center space-x-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span>Open original</span>
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </a>
                  
                  <span className="text-xs text-gray-400">
                    {new Date(bookmark.createdAt).toLocaleString()}
                  </span>
                </div>
              </div>
            )}
            
            {/* Delete Confirmation */}
            {isDeleting && (
              <div className="mt-3 pt-3 border-t border-red-200 bg-red-50 -mx-4 -mb-4 px-4 pb-4 rounded-b-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-red-800">Delete this bookmark?</span>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeletingBookmark(null);
                      }}
                      className="text-xs text-gray-600 hover:text-gray-800"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={(e) => handleDeleteClick(e, bookmark.id)}
                      className="text-xs text-red-600 hover:text-red-800 font-medium"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
      
      {/* Loading More Indicator */}
      {loading && bookmarks.length > 0 && (
        <div className="flex items-center justify-center py-4">
          <div className="loading-spinner w-4 h-4 mr-2"></div>
          <span className="text-sm text-gray-500">Loading more...</span>
        </div>
      )}
    </div>
  );
};

export default BookmarkList;