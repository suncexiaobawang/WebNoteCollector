// GeneralSettings Component for Options
// Handles general application settings

import React from 'react';
import type { UserConfig } from '../../shared/storage';

interface GeneralSettingsProps {
  config: UserConfig | null;
  onConfigUpdate: (updates: Partial<UserConfig>) => Promise<void>;
  saving: boolean;
}

export const GeneralSettings: React.FC<GeneralSettingsProps> = ({
  config,
  onConfigUpdate,
  saving
}) => {


  if (!config) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="loading-spinner w-8 h-8 mx-auto mb-4"></div>
          <p className="text-gray-500">Loading settings...</p>
        </div>
      </div>
    );
  }

  const handlePreferenceChange = async (key: keyof UserConfig['preferences'], value: any) => {
    const updates = {
      preferences: {
        ...config.preferences,
        [key]: value
      }
    };
    
    onConfigUpdate(updates);
  };

  const handleUserTypeChange = async (userType: 'free' | 'premium') => {
    const updates = { userType };
    onConfigUpdate(updates);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">General Settings</h1>
        <p className="text-gray-600 mt-2">Configure your WebNoteCollector preferences</p>
      </div>

      {/* User Type */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Account Type</h2>
        <div className="space-y-4">
          <div className="flex items-center space-x-4">
            <label className="flex items-center space-x-3 cursor-pointer">
              <input
                type="radio"
                name="userType"
                value="free"
                checked={config.userType === 'free'}
                onChange={() => handleUserTypeChange('free')}
                className="form-radio text-blue-600"
                disabled={saving}
              />
              <div>
                <span className="font-medium text-gray-900">Free</span>
                <p className="text-sm text-gray-500">Basic bookmark management with AI tag suggestions</p>
              </div>
            </label>
          </div>
          
          <div className="flex items-center space-x-4">
            <label className="flex items-center space-x-3 cursor-pointer">
              <input
                type="radio"
                name="userType"
                value="premium"
                checked={config.userType === 'premium'}
                onChange={() => handleUserTypeChange('premium')}
                className="form-radio text-blue-600"
                disabled={saving}
              />
              <div>
                <span className="font-medium text-gray-900">Premium</span>
                <p className="text-sm text-gray-500">Advanced AI analysis, unlimited bookmarks, and priority support</p>
              </div>
            </label>
          </div>
        </div>
      </div>

      {/* Appearance */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Appearance</h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <label className="font-medium text-gray-900">Theme</label>
              <p className="text-sm text-gray-500">Choose your preferred color scheme</p>
            </div>
            <select
              value={config.preferences.theme}
              onChange={(e) => handlePreferenceChange('theme', e.target.value as 'light' | 'dark')}
              className="form-select"
              disabled={saving}
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <label className="font-medium text-gray-900">View Mode</label>
              <p className="text-sm text-gray-500">How bookmarks are displayed</p>
            </div>
            <select
              value={config.preferences.viewMode}
              onChange={(e) => handlePreferenceChange('viewMode', e.target.value as 'grid' | 'list')}
              className="form-select"
              disabled={saving}
            >
              <option value="grid">Grid</option>
              <option value="list">List</option>
            </select>
          </div>
        </div>
      </div>

      {/* Behavior */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Behavior</h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <label className="font-medium text-gray-900">Auto-tag bookmarks</label>
              <p className="text-sm text-gray-500">Automatically suggest tags when saving bookmarks</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={config.preferences.autoTag}
                onChange={(e) => handlePreferenceChange('autoTag', e.target.checked)}
                className="sr-only"
                disabled={saving}
              />
              <div className={`w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600 ${saving ? 'opacity-50 cursor-not-allowed' : ''}`}></div>
            </label>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <label className="font-medium text-gray-900">Show floating button</label>
              <p className="text-sm text-gray-500">Display a floating save button on web pages</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={config.preferences.showFloatingButton}
                onChange={(e) => handlePreferenceChange('showFloatingButton', e.target.checked)}
                className="sr-only"
                disabled={saving}
              />
              <div className={`w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600 ${saving ? 'opacity-50 cursor-not-allowed' : ''}`}></div>
            </label>
          </div>
        </div>
      </div>

      {/* Storage */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Storage</h2>
        <div className="space-y-4">
          <div>
            <label className="block font-medium text-gray-900 mb-2">Storage Path</label>
            <input
              type="text"
              value={config.storagePath || ''}
              onChange={(e) => onConfigUpdate({ storagePath: e.target.value })}
              placeholder="Default storage location"
              className="form-input w-full"
              disabled={saving}
            />
            <p className="text-sm text-gray-500 mt-1">Leave empty to use default browser storage</p>
          </div>
        </div>
      </div>

      {/* Save Status */}
      {saving && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <div className="loading-spinner w-4 h-4"></div>
            <span className="text-sm text-blue-800">Saving settings...</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default GeneralSettings;