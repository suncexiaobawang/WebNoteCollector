// TagFilter Component for Popup
// Provides tag-based filtering functionality

import React, { useState } from 'react';
import type { Tag } from '../../shared/storage';

interface TagFilterProps {
  tags: Tag[];
  selectedTags: string[];
  onChange: (tagIds: string[]) => void;
  maxVisible?: number;
}

export const TagFilter: React.FC<TagFilterProps> = ({
  tags,
  selectedTags,
  onChange,
  maxVisible = 8
}) => {
  const [showAll, setShowAll] = useState(false);
  
  // Sort tags by usage count (most used first)
  const sortedTags = [...tags].sort((a, b) => (b.usageCount || 0) - (a.usageCount || 0));
  
  // Determine which tags to show
  const visibleTags = showAll ? sortedTags : sortedTags.slice(0, maxVisible);
  const hasMoreTags = sortedTags.length > maxVisible;

  const handleTagClick = (tagId: string) => {
    const newSelectedTags = selectedTags.includes(tagId)
      ? selectedTags.filter(id => id !== tagId)
      : [...selectedTags, tagId];
    
    onChange(newSelectedTags);
  };

  const handleClearAll = () => {
    onChange([]);
  };

  if (tags.length === 0) {
    return (
      <div className="text-center py-4">
        <p className="text-sm text-gray-500">No tags available</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-700">Filter by Tags</h3>
        {selectedTags.length > 0 && (
          <button
            onClick={handleClearAll}
            className="text-xs text-blue-600 hover:text-blue-800 font-medium"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Tag List */}
      <div className="flex flex-wrap gap-2">
        {visibleTags.map((tag) => {
          const isSelected = selectedTags.includes(tag.id);
          
          return (
            <button
              key={tag.id}
              onClick={() => handleTagClick(tag.id)}
              className={`tag-chip clickable transition-all duration-200 ${
                isSelected 
                  ? 'selected ring-2 ring-blue-300' 
                  : 'hover:bg-gray-200'
              }`}
              title={`${tag.name} (${tag.usageCount || 0} bookmarks)`}
            >
              <span className="flex items-center space-x-1">
                <span>{tag.name}</span>
                {tag.usageCount && tag.usageCount > 0 && (
                  <span className={`text-xs ${
                    isSelected ? 'text-blue-600' : 'text-gray-500'
                  }`}>
                    {tag.usageCount}
                  </span>
                )}
              </span>
            </button>
          );
        })}
        
        {/* Show More/Less Button */}
        {hasMoreTags && (
          <button
            onClick={() => setShowAll(!showAll)}
            className="tag-chip clickable border-dashed border-gray-300 text-gray-600 hover:border-gray-400 hover:text-gray-800"
          >
            {showAll ? (
              <span className="flex items-center space-x-1">
                <span>Show less</span>
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                </svg>
              </span>
            ) : (
              <span className="flex items-center space-x-1">
                <span>+{sortedTags.length - maxVisible} more</span>
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </span>
            )}
          </button>
        )}
      </div>

      {/* Selected Tags Summary */}
      {selectedTags.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-blue-800">
              Filtering by {selectedTags.length} tag{selectedTags.length > 1 ? 's' : ''}
            </span>
            <div className="flex items-center space-x-2">
              {selectedTags.slice(0, 3).map((tagId) => {
                const tag = tags.find(t => t.id === tagId);
                return tag ? (
                  <span key={tagId} className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                    {tag.name}
                  </span>
                ) : null;
              })}
              {selectedTags.length > 3 && (
                <span className="text-xs text-blue-600">
                  +{selectedTags.length - 3} more
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TagFilter;