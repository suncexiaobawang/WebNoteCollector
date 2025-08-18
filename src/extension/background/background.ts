// Background Script for WebNoteCollector Extension
// Service Worker for Manifest V3

import { StorageManager } from '../shared/storage';
import { AITagService } from '../shared/ai-service';
import { MessageHandler } from '../shared/message-handler';

// Initialize services
const storageManager = new StorageManager();
const aiTagService = new AITagService();
const messageHandler = new MessageHandler(storageManager, aiTagService);

// Extension installation handler
chrome.runtime.onInstalled.addListener((details) => {
  console.log('WebNoteCollector installed:', details.reason);
  
  // Create context menu on install/enable
  chrome.contextMenus.create({
    id: 'save-bookmark',
    title: 'Save to WebNoteCollector',
    contexts: ['page', 'selection']
  });
  
  if (details.reason === 'install') {
    // Initialize default settings
    storageManager.initializeDefaults();
    
    // Open options page for first-time setup
    chrome.tabs.create({
      url: chrome.runtime.getURL('options.html')
    });
  }
});

// Message handling from content scripts and popup
chrome.runtime.onMessage.addListener(async (message, sender, sendResponse) => {
  // Handle special messages first
  if (message.type === 'OPEN_OPTIONS_PAGE') {
    chrome.tabs.create({
      url: chrome.runtime.getURL('options.html')
    });
    sendResponse({ success: true });
    return;
  }
  
  if (message.type === 'OPEN_NEW_TAB') {
    console.log('[WebNoteCollector Background] Received OPEN_NEW_TAB message:', message);
    
    (async () => {
      try {
        const tab = await chrome.tabs.create({
          url: message.url,
          active: true
        });
        console.log('[WebNoteCollector Background] New tab created successfully:', tab.id, tab.url);
        
        // Store the tab info for popup blocker detection
        await chrome.storage.local.set({
          lastOpenedTab: {
            id: tab.id,
            url: tab.url,
            timestamp: Date.now()
          }
        });
        
        sendResponse({ success: true, tabId: tab.id });
      } catch (error) {
        console.error('[WebNoteCollector Background] Failed to create new tab:', error);
        sendResponse({ success: false, error: error instanceof Error ? error.message : 'Unknown error' });
      }
    })();
    
    return true; // Keep message channel open for async response
  }
  
  if (message.type === 'CHECK_TAB_OPENED') {
    console.log('[WebNoteCollector Background] Received CHECK_TAB_OPENED message');
    try {
      const result = await chrome.storage.local.get(['lastOpenedTab']);
      const lastTab = result.lastOpenedTab;
      
      if (lastTab && (Date.now() - lastTab.timestamp) < 5000) {
        // Check if the tab still exists
        try {
          const tab = await chrome.tabs.get(lastTab.id);
          if (tab && tab.url === lastTab.url) {
            console.log('[WebNoteCollector Background] Tab opened successfully');
            sendResponse({ success: true, tabExists: true });
          } else {
            console.log('[WebNoteCollector Background] Tab URL mismatch or tab not found');
            sendResponse({ success: false, tabExists: false });
          }
        } catch (tabError) {
          console.log('[WebNoteCollector Background] Tab no longer exists:', tabError);
          sendResponse({ success: false, tabExists: false });
        }
      } else {
        console.log('[WebNoteCollector Background] No recent tab opening detected');
        sendResponse({ success: false, tabExists: false });
      }
    } catch (error) {
      console.error('[WebNoteCollector Background] Failed to check tab status:', error);
      sendResponse({ success: false, error: error instanceof Error ? error.message : 'Unknown error' });
    }
    return;
  }
  
  if (message.type === 'SAVE_BOOKMARK_DATA') {
    // Save bookmark data to local storage for notes functionality
    try {
      const response = await messageHandler.handleMessage({
        type: 'SAVE_BOOKMARK',
        data: message.data
      }, sender, () => {});
      sendResponse(response);
    } catch (error) {
      sendResponse({ success: false, error: error instanceof Error ? error.message : 'Unknown error' });
    }
    return;
  }
  
  // Handle other messages through messageHandler
  messageHandler.handleMessage(message, sender, sendResponse);
  return true; // Keep message channel open for async responses
});

// Context menu setup
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'save-bookmark' && tab) {
    messageHandler.saveCurrentPage(tab);
  }
});

// Handle extension startup
chrome.runtime.onStartup.addListener(() => {
  console.log('WebNoteCollector started');
});

// Tab update listener for auto-detection
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    // Skip restricted pages
    if (tab.url.startsWith('chrome://') || 
        tab.url.startsWith('chrome-extension://') ||
        tab.url.startsWith('moz-extension://') ||
        tab.url.startsWith('edge://')) {
      return;
    }
    
    try {
      // Check if content script is already injected
      const results = await chrome.scripting.executeScript({
        target: { tabId },
        func: () => {
          return typeof (window as any).webNoteCollectorInjected !== 'undefined';
        }
      });
      
      // Only inject if not already present
      if (!results[0]?.result) {
        await chrome.scripting.executeScript({
          target: { tabId },
          files: ['content.js']
        });
      }
    } catch (error) {
      // Ignore errors for restricted pages or permission issues
      console.log('Failed to inject content script:', error);
    }
  }
});

export {};