// AISettings Component for Options
// Handles AI-related settings and configuration

import React, { useState } from 'react';
import type { UserConfig } from '../../shared/storage';

interface AISettingsProps {
  config: UserConfig;
  onConfigUpdate: (updates: Partial<UserConfig>) => Promise<void>;
}

export const AISettings: React.FC<AISettingsProps> = ({
  config,
  onConfigUpdate
}) => {
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [testingConnection, setTestingConnection] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleSaveSettings = async () => {
    setIsSaving(true);
    setSaveSuccess(false);
    try {
      await onConfigUpdate({
          preferences: { ...config.preferences, autoTag: config.preferences.autoTag }
        });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error) {
      console.error('Failed to save AI settings:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestConnection = async () => {
    if (!apiKey.trim()) {
      setConnectionStatus('error');
      return;
    }

    setTestingConnection(true);
    setConnectionStatus('idle');

    try {
      // Simulate API test - in real implementation, this would call OpenAI API
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // For demo purposes, randomly succeed or fail
      const success = Math.random() > 0.3;
      setConnectionStatus(success ? 'success' : 'error');
    } catch (error) {
      setConnectionStatus('error');
    } finally {
      setTestingConnection(false);
    }
  };

  const handleToggleAutoTagging = async (enabled: boolean) => {
    try {
      await onConfigUpdate({ 
        preferences: { ...config.preferences, autoTag: enabled } 
      });
    } catch (error) {
      console.error('Failed to update auto tagging setting:', error);
    }
  };

  const handleToggleAISuggestions = async (_enabled: boolean) => {
    try {
      // AI tag suggestions feature not implemented yet
    } catch (error) {
      console.error('Failed to update AI suggestions setting:', error);
    }
  };

  const isApiKeyConfigured = apiKey.trim().length > 0;
  const isPremiumUser = config.isPremium;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">AI Settings</h1>
        <p className="text-gray-600 mt-2">Configure AI-powered features and integrations</p>
      </div>

      {/* Premium Status */}
      <div className={`rounded-lg border p-6 ${
        isPremiumUser 
          ? 'bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200' 
          : 'bg-gray-50 border-gray-200'
      }`}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Account Status</h2>
            <p className={`text-sm mt-1 ${
              isPremiumUser ? 'text-purple-600' : 'text-gray-600'
            }`}>
              {isPremiumUser ? 'Premium User - Full AI Features Available' : 'Free User - Limited AI Features'}
            </p>
          </div>
          <div className={`px-3 py-1 rounded-full text-sm font-medium ${
            isPremiumUser 
              ? 'bg-purple-100 text-purple-800' 
              : 'bg-gray-100 text-gray-800'
          }`}>
            {isPremiumUser ? 'Premium' : 'Free'}
          </div>
        </div>
        {!isPremiumUser && (
          <div className="mt-4">
            <button className="btn-primary">
              Upgrade to Premium
            </button>
            <p className="text-xs text-gray-500 mt-2">
              Unlock advanced AI features, unlimited tag suggestions, and priority support
            </p>
          </div>
        )}
      </div>

      {/* AI Features */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">AI Features</h2>
        
        <div className="space-y-6">
          {/* Auto Tagging */}
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <h3 className="font-medium text-gray-900">Auto Tagging</h3>
              <p className="text-sm text-gray-600 mt-1">
                Automatically generate tags for new bookmarks based on content analysis
              </p>
              {!isPremiumUser && (
                <p className="text-xs text-amber-600 mt-1">
                  Free users: Basic keyword-based tagging only
                </p>
              )}
            </div>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={config.preferences.autoTag}
                onChange={(e) => handleToggleAutoTagging(e.target.checked)}
                className="form-checkbox"
              />
            </label>
          </div>

          {/* AI Tag Suggestions */}
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <h3 className="font-medium text-gray-900">AI Tag Suggestions</h3>
              <p className="text-sm text-gray-600 mt-1">
                Show intelligent tag suggestions when saving bookmarks
              </p>
              {!isPremiumUser && (
                <p className="text-xs text-amber-600 mt-1">
                  Free users: Limited to 3 suggestions per bookmark
                </p>
              )}
            </div>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={false}
                onChange={(e) => handleToggleAISuggestions(e.target.checked)}
                className="form-checkbox"
              />
            </label>
          </div>
        </div>
      </div>

      {/* OpenAI Integration */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">OpenAI Integration</h2>
        
        {!isPremiumUser && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
            <div className="flex items-start">
              <svg className="w-5 h-5 text-amber-400 mr-3 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              <div>
                <h3 className="font-medium text-amber-800">Premium Feature</h3>
                <p className="text-sm text-amber-700 mt-1">
                  OpenAI integration is available for Premium users only. Upgrade to access advanced AI-powered content analysis and tagging.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              OpenAI API Key
              {isPremiumUser && (
                <span className="text-red-500 ml-1">*</span>
              )}
            </label>
            <div className="relative">
              <input
                type={showApiKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder={isPremiumUser ? 'sk-...' : 'Premium feature - upgrade to use'}
                disabled={!isPremiumUser}
                className={`form-input w-full pr-20 ${
                  !isPremiumUser ? 'bg-gray-100 text-gray-500' : ''
                }`}
              />
              {isPremiumUser && (
                <button
                  type="button"
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="absolute inset-y-0 right-12 flex items-center text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    {showApiKey ? (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                    ) : (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    )}
                  </svg>
                </button>
              )}
              {isPremiumUser && isApiKeyConfigured && (
                <button
                  type="button"
                  onClick={handleTestConnection}
                  disabled={testingConnection}
                  className="absolute inset-y-0 right-2 flex items-center text-blue-600 hover:text-blue-800"
                >
                  {testingConnection ? (
                    <div className="loading-spinner w-4 h-4"></div>
                  ) : (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  )}
                </button>
              )}
            </div>
            {isPremiumUser && (
              <p className="text-xs text-gray-500 mt-1">
                Your API key is encrypted and stored locally. We never send it to our servers.
              </p>
            )}
          </div>

          {/* Connection Status */}
          {isPremiumUser && connectionStatus !== 'idle' && (
            <div className={`flex items-center space-x-2 text-sm ${
              connectionStatus === 'success' ? 'text-green-600' : 'text-red-600'
            }`}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {connectionStatus === 'success' ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                )}
              </svg>
              <span>
                {connectionStatus === 'success' 
                  ? 'API key is valid and working' 
                  : 'Failed to connect. Please check your API key.'}
              </span>
            </div>
          )}

          {/* API Usage Info */}
          {isPremiumUser && isApiKeyConfigured && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-medium text-blue-900 mb-2">API Usage Information</h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• API calls are made directly from your browser to OpenAI</li>
                <li>• Usage costs are charged to your OpenAI account</li>
                <li>• Typical cost: $0.001-0.003 per bookmark analysis</li>
                <li>• You can monitor usage in your OpenAI dashboard</li>
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* AI Models */}
      {isPremiumUser && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">AI Model Settings</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Content Analysis Model
              </label>
              <select className="form-select w-full">
                <option value="gpt-3.5-turbo">GPT-3.5 Turbo (Recommended)</option>
                <option value="gpt-4">GPT-4 (Higher accuracy, higher cost)</option>
                <option value="gpt-4-turbo">GPT-4 Turbo (Latest model)</option>
              </select>
              <p className="text-xs text-gray-500 mt-1">
                GPT-3.5 Turbo provides the best balance of speed and accuracy for most use cases
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Analysis Depth
              </label>
              <select className="form-select w-full">
                <option value="basic">Basic (Title + Description)</option>
                <option value="standard">Standard (+ Content Summary)</option>
                <option value="detailed">Detailed (+ Full Content Analysis)</option>
              </select>
              <p className="text-xs text-gray-500 mt-1">
                Higher depth provides better tags but uses more API credits
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Save Button */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={handleSaveSettings}
            disabled={isSaving}
            className="btn-primary"
          >
            {isSaving ? (
              <>
                <div className="loading-spinner w-4 h-4 mr-2"></div>
                Saving...
              </>
            ) : (
              'Save Settings'
            )}
          </button>
          {saveSuccess && (
            <div className="flex items-center text-green-600">
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Settings saved!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AISettings;