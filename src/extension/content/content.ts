// Content Script for WebNoteCollector Extension
// Injected into web pages to provide bookmark functionality

import { PageExtractor } from '../shared/page-extractor';
import { FloatingButton } from './floating-button';

// Mark as injected to prevent duplicate injection
(window as any).webNoteCollectorInjected = true;

class ContentScript {
  private pageExtractor: PageExtractor;
  private floatingButton: FloatingButton;
  private isInitialized = false;

  constructor() {
    this.pageExtractor = new PageExtractor();
    this.floatingButton = new FloatingButton(this.handleBookmark.bind(this));
  }

  init() {
    console.log('[WebNoteCollector] Content script initializing...', {
      url: window.location.href,
      readyState: document.readyState,
      isInitialized: this.isInitialized
    });
    
    if (this.isInitialized) {
      console.log('[WebNoteCollector] Already initialized, skipping');
      return;
    }
    
    // Skip initialization on restricted pages
    if (this.isRestrictedPage()) {
      console.log('[WebNoteCollector] Restricted page detected, skipping initialization');
      return;
    }

    this.setupFloatingButton();
    this.setupMessageListener();
    this.isInitialized = true;
    console.log('[WebNoteCollector] Content script initialized successfully');
  }

  private isRestrictedPage(): boolean {
    const restrictedDomains = [
      'chrome://',
      'chrome-extension://',
      'moz-extension://',
      'edge://',
      'about:'
    ];
    
    return restrictedDomains.some(domain => 
      window.location.href.startsWith(domain)
    );
  }

  private setupFloatingButton() {
    console.log('[WebNoteCollector] Setting up floating button...');
    // Check if user has enabled floating button
    chrome.storage.sync.get(['showFloatingButton'], (result) => {
      console.log('[WebNoteCollector] Storage result:', result);
      if (result.showFloatingButton !== false) {
        console.log('[WebNoteCollector] Showing floating button');
        this.floatingButton.show();
      } else {
        console.log('[WebNoteCollector] Floating button disabled in settings');
      }
    });
  }

  private setupMessageListener() {
    chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
      switch (message.type) {
        case 'EXTRACT_PAGE_CONTENT':
          this.handleExtractContent(sendResponse);
          return true;
        
        case 'TOGGLE_FLOATING_BUTTON':
          this.floatingButton.toggle();
          break;
        
        case 'BOOKMARK_CURRENT_PAGE':
          this.handleBookmark();
          break;
      }
    });
  }

  private async handleExtractContent(sendResponse: (response: any) => void) {
    try {
      const pageData = await this.pageExtractor.extractPageData();
      sendResponse({ success: true, data: pageData });
    } catch (error) {
      console.error('Failed to extract page content:', error);
      sendResponse({ success: false, error: error instanceof Error ? error.message : 'Unknown error' });
    }
  }

  private async handleBookmark() {
    let isFirstUse = false;
    
    try {
      console.log('[WebNoteCollector] handleBookmark called');
      // Show loading state
      this.floatingButton.setLoading(true);
      
      // Check if this is first time use
      const result = await chrome.storage.local.get(['hasUsedBookmark']);
      console.log('[WebNoteCollector] First use check result:', result);
      
      if (!result.hasUsedBookmark) {
        console.log('[WebNoteCollector] First time use detected');
        isFirstUse = true;
        
        // Show first use confirmation dialog
        const shouldOpenTab = await this.showFirstUseDialog();
        
        if (shouldOpenTab) {
          // Mark as used and try to open new tab
          await chrome.storage.local.set({ hasUsedBookmark: true });
          console.log('[WebNoteCollector] hasUsedBookmark set to true');
          
          try {
            console.log('[WebNoteCollector] Sending OPEN_NEW_TAB message...');
            const response = await chrome.runtime.sendMessage({ 
              type: 'OPEN_NEW_TAB', 
              url: 'http://localhost:5173/' 
            });
            console.log('[WebNoteCollector] OPEN_NEW_TAB message response:', response);
            
            if (response && response.success) {
              console.log('[WebNoteCollector] Tab opened successfully, tabId:', response.tabId);
              this.floatingButton.showSuccess();
              this.showNotification('✅ 首次使用！主页已打开');
              
              // Additional verification after a short delay
              setTimeout(() => {
                this.checkTabOpened();
              }, 1500);
            } else {
              console.error('[WebNoteCollector] Failed to open tab, response:', response);
              this.showFallbackOptions();
            }
          } catch (error) {
            console.error('[WebNoteCollector] Failed to send OPEN_NEW_TAB message:', error);
            this.showFallbackOptions();
          }
        } else {
          // User cancelled, reset loading state
          this.floatingButton.setLoading(false);
          return;
        }
        
        // First use handling complete, don't proceed to bookmark saving
        return;
      } else {
        console.log('[WebNoteCollector] Not first time use, proceeding with normal bookmark');
        
        // Extract page data
        const pageData = await this.pageExtractor.extractPageData();
        
        // Use native Chrome bookmarks API
        const bookmark = await chrome.bookmarks.create({
          title: pageData.title,
          url: pageData.url
        });
        
        if (bookmark) {
          this.floatingButton.showSuccess();
          this.showNotification('✅ 收藏成功！已保存到浏览器书签');
          
          // Also save to local storage for notes functionality
          await chrome.runtime.sendMessage({
            type: 'SAVE_BOOKMARK_DATA',
            data: {
              ...pageData,
              chromeBookmarkId: bookmark.id
            }
          });
        } else {
          throw new Error('Failed to create bookmark');
        }
      }
    } catch (error) {
      console.error('Failed to bookmark page:', error);
      this.floatingButton.showError();
      
      if (isFirstUse) {
        this.showNotification('❌ 首次使用失败：' + (error instanceof Error ? error.message : '未知错误'), 'error');
      } else {
        this.showNotification('❌ 收藏失败：' + (error instanceof Error ? error.message : '未知错误'), 'error');
      }
    } finally {
      // Always reset loading state
      this.floatingButton.setLoading(false);
      console.log('[WebNoteCollector] Loading state reset');
    }
  }

  private async showFirstUseDialog(): Promise<boolean> {
    return new Promise((resolve) => {
      // Create modal dialog
      const modal = document.createElement('div');
      modal.className = 'wnc-first-use-modal';
      modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10002;
        font-family: system-ui, -apple-system, sans-serif;
      `;
      
      const dialog = document.createElement('div');
      dialog.style.cssText = `
        background: white;
        padding: 24px;
        border-radius: 12px;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
        max-width: 400px;
        text-align: center;
      `;
      
      dialog.innerHTML = `
        <h3 style="margin: 0 0 16px 0; color: #1f2937; font-size: 18px;">🎉 欢迎使用 Web Note Collector！</h3>
        <p style="margin: 0 0 20px 0; color: #6b7280; line-height: 1.5;">首次使用将打开插件主页，您可以在那里管理收藏的网页和笔记。</p>
        <div style="display: flex; gap: 12px; justify-content: center;">
          <button id="wnc-cancel" style="
            padding: 8px 16px;
            border: 1px solid #d1d5db;
            background: white;
            color: #374151;
            border-radius: 6px;
            cursor: pointer;
            font-size: 14px;
          ">取消</button>
          <button id="wnc-confirm" style="
            padding: 8px 16px;
            border: none;
            background: #3b82f6;
            color: white;
            border-radius: 6px;
            cursor: pointer;
            font-size: 14px;
          ">打开主页</button>
        </div>
      `;
      
      modal.appendChild(dialog);
      document.body.appendChild(modal);
      
      // Handle button clicks
      const cancelBtn = dialog.querySelector('#wnc-cancel') as HTMLButtonElement;
      const confirmBtn = dialog.querySelector('#wnc-confirm') as HTMLButtonElement;
      
      const cleanup = () => {
        if (modal.parentNode) {
          modal.parentNode.removeChild(modal);
        }
      };
      
      cancelBtn.addEventListener('click', () => {
        cleanup();
        resolve(false);
      });
      
      confirmBtn.addEventListener('click', () => {
        cleanup();
        resolve(true);
      });
      
      // Close on backdrop click
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          cleanup();
          resolve(false);
        }
      });
    });
  }
  
  private async checkTabOpened() {
    try {
      // Try to get information about recently opened tabs
      const response = await chrome.runtime.sendMessage({ type: 'CHECK_TAB_OPENED' });
      
      if (!response || !response.success) {
        console.log('[WebNoteCollector] Tab may have been blocked by popup blocker');
        this.showFallbackOptions();
      }
    } catch (error) {
      console.error('[WebNoteCollector] Failed to check tab status:', error);
      this.showFallbackOptions();
    }
  }
  
  private showFallbackOptions() {
    // Create fallback notification with manual link
    const notification = document.createElement('div');
    notification.className = 'wnc-fallback-notification';
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #f59e0b;
      color: white;
      padding: 16px;
      border-radius: 8px;
      font-size: 14px;
      font-family: system-ui, -apple-system, sans-serif;
      z-index: 10001;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      max-width: 300px;
      line-height: 1.4;
    `;
    
    notification.innerHTML = `
      <div style="margin-bottom: 12px;">⚠️ 浏览器可能阻止了弹窗</div>
      <div style="margin-bottom: 12px; font-size: 13px;">请手动打开插件主页：</div>
      <a href="http://localhost:5173/" target="_blank" style="
        color: white;
        text-decoration: underline;
        font-weight: bold;
        display: block;
        margin-bottom: 8px;
      ">点击这里打开主页</a>
      <div style="font-size: 12px; opacity: 0.9;">或在浏览器中输入：localhost:5173</div>
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after 8 seconds (longer for fallback)
    setTimeout(() => {
      if (notification.parentNode) {
        notification.style.animation = 'wnc-slide-out 0.3s ease-in';
        setTimeout(() => {
          if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
          }
        }, 300);
      }
    }, 8000);
    
    this.floatingButton.showError();
  }

  private showNotification(message: string, type: 'success' | 'error' = 'success') {
    // Create a simple notification
    const notification = document.createElement('div');
    notification.className = `wnc-notification wnc-notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: ${type === 'success' ? '#10b981' : '#ef4444'};
      color: white;
      padding: 12px 16px;
      border-radius: 8px;
      font-size: 14px;
      font-family: system-ui, -apple-system, sans-serif;
      z-index: 10001;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      animation: wnc-slide-in 0.3s ease-out;
    `;
    
    // Add animation styles
    if (!document.querySelector('#wnc-notification-styles')) {
      const styles = document.createElement('style');
      styles.id = 'wnc-notification-styles';
      styles.textContent = `
        @keyframes wnc-slide-in {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes wnc-slide-out {
          from { transform: translateX(0); opacity: 1; }
          to { transform: translateX(100%); opacity: 0; }
        }
      `;
      document.head.appendChild(styles);
    }
    
    document.body.appendChild(notification);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
      notification.style.animation = 'wnc-slide-out 0.3s ease-in';
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
        }
      }, 300);
    }, 3000);
  }
}

// Add global reset function for debugging
(window as any).resetWebNoteCollectorFirstUse = async () => {
  try {
    await chrome.storage.local.remove(['hasUsedBookmark']);
    console.log('[WebNoteCollector] First use status reset successfully');
    alert('首次使用状态已重置！下次点击收藏按钮将会打开新标签页。');
  } catch (error) {
    console.error('[WebNoteCollector] Failed to reset first use status:', error);
    alert('重置失败：' + (error instanceof Error ? error.message : '未知错误'));
  }
};

// Add global check function for debugging
(window as any).checkWebNoteCollectorFirstUse = async () => {
  try {
    const result = await chrome.storage.local.get(['hasUsedBookmark']);
    console.log('[WebNoteCollector] Current first use status:', result);
    alert('当前首次使用状态：' + (result.hasUsedBookmark ? '已使用过' : '未使用过'));
  } catch (error) {
    console.error('[WebNoteCollector] Failed to check first use status:', error);
    alert('检查失败：' + (error instanceof Error ? error.message : '未知错误'));
  }
};

console.log('[WebNoteCollector] Debug functions available:');
console.log('- resetWebNoteCollectorFirstUse(): 重置首次使用状态');
console.log('- checkWebNoteCollectorFirstUse(): 检查当前首次使用状态');

// Initialize content script
const contentScript = new ContentScript();

// Wait for DOM to be ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => contentScript.init());
} else {
  contentScript.init();
}



export {};