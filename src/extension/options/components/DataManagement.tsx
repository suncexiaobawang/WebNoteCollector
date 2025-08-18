// DataManagement Component for Options
// Handles data import, export, and backup operations

import React, { useState } from 'react';
import type { Bookmark, Tag } from '../../shared/storage';

interface DataManagementProps {
  bookmarks: Bookmark[];
  tags: Tag[];
  onExportData: () => Promise<void>;
  onImportData: (data: { bookmarks: Bookmark[]; tags: Tag[] }) => Promise<void>;
}

interface ImportStats {
  bookmarks: number;
  tags: number;
  duplicates: number;
}

export const DataManagement: React.FC<DataManagementProps> = ({
  bookmarks,
  tags,
  onExportData,
  onImportData
}) => {
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importStats, setImportStats] = useState<ImportStats | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [exportSuccess, setExportSuccess] = useState(false);

  const handleExportData = async () => {
    setIsExporting(true);
    setExportSuccess(false);
    try {
      await onExportData();
      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 3000);
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    setImportError(null);
    setImportStats(null);

    try {
      const text = await file.text();
      let data;

      // Try to parse as JSON
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error('Invalid JSON format');
      }

      // Validate data structure
      if (!data.bookmarks || !Array.isArray(data.bookmarks)) {
        throw new Error('Invalid data format: bookmarks array is required');
      }

      if (!data.tags || !Array.isArray(data.tags)) {
        throw new Error('Invalid data format: tags array is required');
      }

      // Validate bookmark structure
      for (const bookmark of data.bookmarks) {
        if (!bookmark.id || !bookmark.title || !bookmark.url) {
          throw new Error('Invalid bookmark format: id, title, and url are required');
        }
      }

      // Validate tag structure
      for (const tag of data.tags) {
        if (!tag.id || !tag.name) {
          throw new Error('Invalid tag format: id and name are required');
        }
      }

      // Calculate import stats
      const existingBookmarkIds = new Set(bookmarks.map(b => b.id));
      const existingTagIds = new Set(tags.map(t => t.id));
      
      const duplicateBookmarks = data.bookmarks.filter((b: Bookmark) => existingBookmarkIds.has(b.id)).length;
      const duplicateTags = data.tags.filter((t: Tag) => existingTagIds.has(t.id)).length;

      const stats: ImportStats = {
        bookmarks: data.bookmarks.length - duplicateBookmarks,
        tags: data.tags.length - duplicateTags,
        duplicates: duplicateBookmarks + duplicateTags
      };

      setImportStats(stats);

      // Import data
      await onImportData(data);
    } catch (error) {
      setImportError(error instanceof Error ? error.message : 'Import failed');
    } finally {
      setIsImporting(false);
      // Reset file input
      event.target.value = '';
    }
  };

  const generateSampleData = () => {
    const sampleData = {
      bookmarks: [
        {
          id: 'sample-1',
          title: 'Sample Bookmark',
          url: 'https://example.com',
          notes: 'This is a sample bookmark',
          tags: ['sample-tag-1'],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ],
      tags: [
        {
          id: 'sample-tag-1',
          name: 'Sample Tag',
          color: '#3b82f6',
          category: 'general',
          createdAt: new Date().toISOString()
        }
      ]
    };

    const blob = new Blob([JSON.stringify(sampleData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample-data.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const estimatedDataSize = () => {
    const data = { bookmarks, tags };
    const jsonString = JSON.stringify(data);
    return formatFileSize(new Blob([jsonString]).size);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Data Management</h1>
        <p className="text-gray-600 mt-2">Import, export, and backup your bookmark data</p>
      </div>

      {/* Data Overview */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Data Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600">{bookmarks.length}</div>
            <div className="text-sm text-gray-500">Bookmarks</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">{tags.length}</div>
            <div className="text-sm text-gray-500">Tags</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600">{estimatedDataSize()}</div>
            <div className="text-sm text-gray-500">Estimated Size</div>
          </div>
        </div>
      </div>

      {/* Export Data */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Export Data</h2>
        <p className="text-gray-600 mb-4">
          Export all your bookmarks and tags to a JSON file for backup or transfer to another device.
        </p>
        <div className="flex items-center space-x-4">
          <button
            onClick={handleExportData}
            disabled={isExporting || bookmarks.length === 0}
            className="btn-primary"
          >
            {isExporting ? (
              <>
                <div className="loading-spinner w-4 h-4 mr-2"></div>
                Exporting...
              </>
            ) : (
              <>
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Export Data
              </>
            )}
          </button>
          {exportSuccess && (
            <div className="flex items-center text-green-600">
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Export successful!
            </div>
          )}
        </div>
        {bookmarks.length === 0 && (
          <p className="text-sm text-gray-500 mt-2">No bookmarks to export</p>
        )}
      </div>

      {/* Import Data */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Import Data</h2>
        <p className="text-gray-600 mb-4">
          Import bookmarks and tags from a JSON file. Existing data with the same IDs will be skipped.
        </p>
        
        <div className="space-y-4">
          <div>
            <label className="btn-secondary cursor-pointer inline-flex items-center">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              {isImporting ? 'Importing...' : 'Choose File'}
              <input
                type="file"
                accept=".json"
                onChange={handleFileSelect}
                disabled={isImporting}
                className="hidden"
              />
            </label>
          </div>

          {isImporting && (
            <div className="flex items-center text-blue-600">
              <div className="loading-spinner w-4 h-4 mr-2"></div>
              Processing file...
            </div>
          )}

          {importStats && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h3 className="font-medium text-green-800 mb-2">Import Successful!</h3>
              <div className="text-sm text-green-700 space-y-1">
                <div>• {importStats.bookmarks} new bookmarks imported</div>
                <div>• {importStats.tags} new tags imported</div>
                {importStats.duplicates > 0 && (
                  <div>• {importStats.duplicates} duplicates skipped</div>
                )}
              </div>
            </div>
          )}

          {importError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <h3 className="font-medium text-red-800 mb-2">Import Failed</h3>
              <p className="text-sm text-red-700">{importError}</p>
            </div>
          )}
        </div>
      </div>

      {/* Data Format */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Data Format</h2>
        <p className="text-gray-600 mb-4">
          The import/export format is JSON with the following structure:
        </p>
        <div className="bg-gray-50 rounded-lg p-4 mb-4">
          <pre className="text-sm text-gray-700 overflow-x-auto">
{`{
  "bookmarks": [
    {
      "id": "unique-id",
      "title": "Bookmark Title",
      "url": "https://example.com",
      "notes": "Optional notes",
      "tags": ["tag-id-1", "tag-id-2"],
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "tags": [
    {
      "id": "unique-tag-id",
      "name": "Tag Name",
      "color": "#3b82f6",
      "category": "general",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}`}
          </pre>
        </div>
        <button
          onClick={generateSampleData}
          className="btn-secondary text-sm"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Download Sample File
        </button>
      </div>

      {/* Backup Tips */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-blue-900 mb-4">Backup Tips</h2>
        <ul className="text-sm text-blue-800 space-y-2">
          <li className="flex items-start">
            <svg className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Export your data regularly to prevent data loss
          </li>
          <li className="flex items-start">
            <svg className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Store backup files in a safe location (cloud storage, external drive)
          </li>
          <li className="flex items-start">
            <svg className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Test your backup files by importing them on a test installation
          </li>
          <li className="flex items-start">
            <svg className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Keep multiple backup versions with different dates
          </li>
        </ul>
      </div>
    </div>
  );
};

export default DataManagement;