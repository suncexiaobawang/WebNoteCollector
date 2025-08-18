// TagManagement Component for Options
// Handles tag creation, editing, and deletion

import React, { useState } from 'react';
import type { Tag } from '../../shared/storage';

interface TagManagementProps {
  tags: Tag[];
  onTagCreate: (name: string, color?: string) => Promise<Tag>;
  onTagUpdate: (tagId: string, updates: { name?: string; color?: string }) => Promise<void>;
  onTagDelete: (tagId: string) => Promise<void>;
}

interface EditingTag {
  id: string;
  name: string;
  color: string;
}

export const TagManagement: React.FC<TagManagementProps> = ({
  tags,
  onTagCreate,
  onTagUpdate,
  onTagDelete
}) => {
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState('#3b82f6');
  const [isCreating, setIsCreating] = useState(false);
  const [editingTag, setEditingTag] = useState<EditingTag | null>(null);
  const [deletingTagId, setDeletingTagId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const predefinedColors = [
    '#3b82f6', // blue
    '#ef4444', // red
    '#10b981', // green
    '#f59e0b', // yellow
    '#8b5cf6', // purple
    '#06b6d4', // cyan
    '#f97316', // orange
    '#84cc16', // lime
    '#ec4899', // pink
    '#6b7280'  // gray
  ];

  const filteredTags = tags.filter(tag => 
    tag.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateTag = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTagName.trim() || isCreating) return;

    setIsCreating(true);
    try {
      await onTagCreate(newTagName.trim(), newTagColor);
      setNewTagName('');
      setNewTagColor('#3b82f6');
    } catch (error) {
      console.error('Failed to create tag:', error);
    } finally {
      setIsCreating(false);
    }
  };

  const handleEditTag = (tag: Tag) => {
    setEditingTag({
      id: tag.id,
      name: tag.name,
      color: tag.color
    });
  };

  const handleSaveEdit = async () => {
    if (!editingTag) return;

    try {
      await onTagUpdate(editingTag.id, {
        name: editingTag.name,
        color: editingTag.color
      });
      setEditingTag(null);
    } catch (error) {
      console.error('Failed to update tag:', error);
    }
  };

  const handleCancelEdit = () => {
    setEditingTag(null);
  };

  const handleDeleteTag = async (tagId: string) => {
    setDeletingTagId(tagId);
    try {
      await onTagDelete(tagId);
    } catch (error) {
      console.error('Failed to delete tag:', error);
    } finally {
      setDeletingTagId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Tag Management</h1>
        <p className="text-gray-600 mt-2">Create and manage your bookmark tags</p>
      </div>

      {/* Create New Tag */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Create New Tag</h2>
        <form onSubmit={handleCreateTag} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tag Name</label>
              <input
                type="text"
                value={newTagName}
                onChange={(e) => setNewTagName(e.target.value)}
                placeholder="Enter tag name"
                className="form-input w-full"
                disabled={isCreating}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Color</label>
              <div className="flex items-center space-x-2">
                <input
                  type="color"
                  value={newTagColor}
                  onChange={(e) => setNewTagColor(e.target.value)}
                  className="w-12 h-10 rounded border border-gray-300"
                  disabled={isCreating}
                />
                <div className="flex flex-wrap gap-1">
                  {predefinedColors.map(color => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setNewTagColor(color)}
                      className={`w-6 h-6 rounded border-2 ${
                        newTagColor === color ? 'border-gray-800' : 'border-gray-300'
                      }`}
                      style={{ backgroundColor: color }}
                      disabled={isCreating}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              type="submit"
              disabled={!newTagName.trim() || isCreating}
              className="btn-primary"
            >
              {isCreating ? (
                <>
                  <div className="loading-spinner w-4 h-4 mr-2"></div>
                  Creating...
                </>
              ) : (
                'Create Tag'
              )}
            </button>
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <div
                className="w-4 h-4 rounded"
                style={{ backgroundColor: newTagColor }}
              ></div>
              <span>Preview</span>
            </div>
          </div>
        </form>
      </div>

      {/* Tag List */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Existing Tags ({tags.length})</h2>
            <div className="w-64">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tags..."
                className="form-input w-full"
              />
            </div>
          </div>
        </div>

        <div className="p-6">
          {filteredTags.length === 0 ? (
            <div className="text-center py-8">
              <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
              <p className="text-gray-500">
                {searchQuery ? 'No tags match your search' : 'No tags created yet'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTags.map(tag => (
                <div key={tag.id} className="border border-gray-200 rounded-lg p-4">
                  {editingTag?.id === tag.id ? (
                    <div className="space-y-3">
                      <input
                        type="text"
                        value={editingTag.name}
                        onChange={(e) => setEditingTag({ ...editingTag, name: e.target.value })}
                        className="form-input w-full"
                      />
                      <div className="flex items-center space-x-2">
                        <input
                          type="color"
                          value={editingTag.color}
                          onChange={(e) => setEditingTag({ ...editingTag, color: e.target.value })}
                          className="w-8 h-8 rounded border border-gray-300"
                        />
                        <div className="flex flex-wrap gap-1">
                          {predefinedColors.slice(0, 5).map(color => (
                            <button
                              key={color}
                              type="button"
                              onClick={() => setEditingTag({ ...editingTag, color })}
                              className={`w-5 h-5 rounded border ${
                                editingTag.color === color ? 'border-gray-800' : 'border-gray-300'
                              }`}
                              style={{ backgroundColor: color }}
                            />
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={handleSaveEdit}
                          className="btn-primary text-sm"
                        >
                          Save
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          className="btn-secondary text-sm"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center space-x-3">
                        <div
                          className="w-4 h-4 rounded flex-shrink-0"
                          style={{ backgroundColor: tag.color }}
                        ></div>
                        <span className="font-medium text-gray-900 truncate">{tag.name}</span>
                      </div>
                      <div className="text-sm text-gray-500">
                        Category: {tag.category || 'general'}
                      </div>
                      <div className="text-sm text-gray-500">
                        Created: {new Date(tag.createdAt).toLocaleDateString()}
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleEditTag(tag)}
                          className="btn-secondary text-sm"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteTag(tag.id)}
                          disabled={deletingTagId === tag.id}
                          className="btn-danger text-sm"
                        >
                          {deletingTagId === tag.id ? (
                            <>
                              <div className="loading-spinner w-3 h-3 mr-1"></div>
                              Deleting...
                            </>
                          ) : (
                            'Delete'
                          )}
                        </button>
                      </div>
                    </div>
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

export default TagManagement;