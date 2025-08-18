// Message Handler for WebNoteCollector Extension
// Handles communication between different parts of the extension

import { StorageManager, Bookmark, Tag } from './storage';
import { AITagService } from './ai-service';
import { PageData } from './page-extractor';

export interface Message {
  type: string;
  data?: any;
  tabId?: number;
}

export interface MessageResponse {
  success: boolean;
  data?: any;
  error?: string;
}

export class MessageHandler {
  private storageManager: StorageManager;
  private aiTagService: AITagService;

  constructor(storageManager: StorageManager, aiTagService: AITagService) {
    this.storageManager = storageManager;
    this.aiTagService = aiTagService;
  }

  async handleMessage(
    message: Message, 
    sender: chrome.runtime.MessageSender, 
    sendResponse: (response: MessageResponse) => void
  ): Promise<void> {
    try {
      let response: MessageResponse;

      switch (message.type) {
        case 'SAVE_BOOKMARK':
          response = await this.handleSaveBookmark(message.data);
          break;

        case 'GET_BOOKMARKS':
          response = await this.handleGetBookmarks(message.data);
          break;

        case 'DELETE_BOOKMARK':
          response = await this.handleDeleteBookmark(message.data.id);
          break;

        case 'UPDATE_BOOKMARK':
          response = await this.handleUpdateBookmark(message.data);
          break;

        case 'SEARCH_BOOKMARKS':
          response = await this.handleSearchBookmarks(message.data.query);
          break;

        case 'GET_TAGS':
          response = await this.handleGetTags();
          break;

        case 'SAVE_TAG':
          response = await this.handleSaveTag(message.data);
          break;

        case 'DELETE_TAG':
          response = await this.handleDeleteTag(message.data.id);
          break;

        case 'ANALYZE_PAGE':
          response = await this.handleAnalyzePage(message.data);
          break;

        case 'GET_USER_CONFIG':
          response = await this.handleGetUserConfig();
          break;

        case 'SAVE_USER_CONFIG':
          response = await this.handleSaveUserConfig(message.data);
          break;

        case 'EXTRACT_PAGE_CONTENT':
          response = await this.handleExtractPageContent(sender.tab);
          break;

        case 'GET_WEBSITES':
          response = await this.handleGetWebsites();
          break;

        case 'EXPORT_DATA':
          response = await this.handleExportData();
          break;

        case 'IMPORT_DATA':
          response = await this.handleImportData(message.data);
          break;

        default:
          response = {
            success: false,
            error: `Unknown message type: ${message.type}`
          };
      }

      sendResponse(response);
    } catch (error) {
      console.error('Error handling message:', error);
      sendResponse({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  private async handleSaveBookmark(pageData: PageData): Promise<MessageResponse> {
    try {
      // Get or create website entry
      const domain = this.storageManager.extractDomain(pageData.url);
      let website = await this.storageManager.getWebsiteByDomain(domain);
      
      if (!website) {
        website = {
          id: this.storageManager.generateId(),
          domain,
          name: this.extractWebsiteName(domain),
          favicon: pageData.favicon,
          bookmarkCount: 0
        };
        await this.storageManager.saveWebsite(website);
      }

      // Generate AI tags
      const userConfig = await this.storageManager.getUserConfig();
      const userType = userConfig?.userType || 'free';
      const aiAnalysis = await this.aiTagService.analyzeContent(pageData, userType);
      
      // Create bookmark
      const bookmark: Bookmark = {
        id: this.storageManager.generateId(),
        url: pageData.url,
        title: pageData.title,
        content: pageData.content,
        favicon: pageData.favicon,
        websiteId: website.id,
        tags: aiAnalysis.tags.map(t => t.tag),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Save bookmark
      await this.storageManager.saveBookmark(bookmark);

      // Update website bookmark count
      website.bookmarkCount++;
      await this.storageManager.saveWebsite(website);

      // Save generated tags
      for (const tagSuggestion of aiAnalysis.tags) {
        const existingTags = await this.storageManager.getAllTags();
        const tagExists = existingTags.some(t => t.name.toLowerCase() === tagSuggestion.tag.toLowerCase());
        
        if (!tagExists) {
          const tag: Tag = {
            id: this.storageManager.generateId(),
            name: tagSuggestion.tag,
            color: this.getTagColor(tagSuggestion.category),
            category: tagSuggestion.category,
            createdAt: new Date(),
            updatedAt: new Date()
          };
          await this.storageManager.saveTag(tag);
        }
      }

      return {
        success: true,
        data: {
          bookmark,
          tags: aiAnalysis.tags,
          summary: aiAnalysis.summary
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to save bookmark'
      };
    }
  }

  private async handleGetBookmarks(filters?: any): Promise<MessageResponse> {
    try {
      let bookmarks = await this.storageManager.getAllBookmarks();
      
      // Apply filters if provided
      if (filters) {
        if (filters.websiteId) {
          bookmarks = bookmarks.filter(b => b.websiteId === filters.websiteId);
        }
        if (filters.tags && filters.tags.length > 0) {
          bookmarks = bookmarks.filter(b => 
            filters.tags.some((tag: string) => b.tags.includes(tag))
          );
        }
        if (filters.dateRange) {
          const { start, end } = filters.dateRange;
          bookmarks = bookmarks.filter(b => {
            const date = new Date(b.createdAt);
            return date >= new Date(start) && date <= new Date(end);
          });
        }
      }

      // Sort by creation date (newest first)
      bookmarks.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      return {
        success: true,
        data: bookmarks
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get bookmarks'
      };
    }
  }

  private async handleDeleteBookmark(id: string): Promise<MessageResponse> {
    try {
      await this.storageManager.deleteBookmark(id);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete bookmark'
      };
    }
  }

  private async handleUpdateBookmark(bookmarkData: Partial<Bookmark> & { id: string }): Promise<MessageResponse> {
    try {
      const existing = await this.storageManager.getBookmark(bookmarkData.id);
      if (!existing) {
        return { success: false, error: 'Bookmark not found' };
      }

      const updated: Bookmark = {
        ...existing,
        ...bookmarkData,
        updatedAt: new Date()
      };

      await this.storageManager.saveBookmark(updated);
      return { success: true, data: updated };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update bookmark'
      };
    }
  }

  private async handleSearchBookmarks(query: string): Promise<MessageResponse> {
    try {
      const results = await this.storageManager.searchBookmarks(query);
      return { success: true, data: results };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to search bookmarks'
      };
    }
  }

  private async handleGetTags(): Promise<MessageResponse> {
    try {
      const tags = await this.storageManager.getAllTags();
      return { success: true, data: tags };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get tags'
      };
    }
  }

  private async handleSaveTag(tagData: Tag): Promise<MessageResponse> {
    try {
      await this.storageManager.saveTag(tagData);
      return { success: true, data: tagData };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to save tag'
      };
    }
  }

  private async handleDeleteTag(id: string): Promise<MessageResponse> {
    try {
      // Get all bookmarks that use this tag
      const bookmarksWithTag = await this.storageManager.getBookmarksByTag(id);
      
      // Remove tag from all bookmarks
       for (const bookmark of bookmarksWithTag) {
         // For now, we'll skip tag removal from bookmarks since we need to implement
         // proper tag ID to name mapping. This is a simplified implementation.
         const updatedBookmark = {
           ...bookmark,
           updatedAt: new Date()
         };
         
         await this.storageManager.saveBookmark(updatedBookmark);
       }
      
      // Delete the tag itself
      await this.storageManager.deleteTag(id);
      
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete tag'
      };
    }
  }

  private async handleAnalyzePage(pageData: PageData): Promise<MessageResponse> {
    try {
      const userConfig = await this.storageManager.getUserConfig();
      const userType = userConfig?.userType || 'free';
      const analysis = await this.aiTagService.analyzeContent(pageData, userType);
      
      return { success: true, data: analysis };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to analyze page'
      };
    }
  }

  private async handleGetUserConfig(): Promise<MessageResponse> {
    try {
      const config = await this.storageManager.getUserConfig();
      return { success: true, data: config };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get user config'
      };
    }
  }

  private async handleSaveUserConfig(config: any): Promise<MessageResponse> {
    try {
      await this.storageManager.saveUserConfig(config);
      return { success: true, data: config };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to save user config'
      };
    }
  }

  private async handleExtractPageContent(tab?: chrome.tabs.Tab): Promise<MessageResponse> {
    try {
      if (!tab?.id) {
        return { success: false, error: 'No active tab' };
      }

      // Inject content script to extract page data
      const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          // This function runs in the page context
          const extractor = new (window as any).PageExtractor();
          return extractor.extractPageData();
        }
      });

      if (results && results[0]) {
        return { success: true, data: results[0].result };
      } else {
        return { success: false, error: 'Failed to extract page content' };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to extract page content'
      };
    }
  }

  private async handleGetWebsites(): Promise<MessageResponse> {
    try {
      const websites = await this.storageManager.getAllWebsites();
      return { success: true, data: websites };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get websites'
      };
    }
  }

  private async handleExportData(): Promise<MessageResponse> {
    try {
      const bookmarks = await this.storageManager.getAllBookmarks();
      const tags = await this.storageManager.getAllTags();
      const config = await this.storageManager.getUserConfig();
      
      const exportData = {
        bookmarks,
        tags,
        config,
        exportDate: new Date().toISOString(),
        version: '1.0.0'
      };
      
      return { success: true, data: exportData };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to export data'
      };
    }
  }

  private async handleImportData(importData: any): Promise<MessageResponse> {
    try {
      // Validate import data structure
      if (!importData.bookmarks || !Array.isArray(importData.bookmarks)) {
        return { success: false, error: 'Invalid import data format' };
      }

      // Import bookmarks
      for (const bookmark of importData.bookmarks) {
        await this.storageManager.saveBookmark(bookmark);
      }

      // Import tags if present
      if (importData.tags && Array.isArray(importData.tags)) {
        for (const tag of importData.tags) {
          await this.storageManager.saveTag(tag);
        }
      }

      return { success: true, data: { imported: importData.bookmarks.length } };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to import data'
      };
    }
  }

  // Helper method to save current page (used by context menu)
  async saveCurrentPage(tab: chrome.tabs.Tab): Promise<void> {
    if (!tab.url || !tab.id) return;

    try {
      // Extract page content
      const response = await this.handleExtractPageContent(tab);
      if (response.success && response.data) {
        await this.handleSaveBookmark(response.data);
      }
    } catch (error) {
      console.error('Failed to save current page:', error);
    }
  }

  private extractWebsiteName(domain: string): string {
    // Remove common prefixes and suffixes to get clean website name
    return domain
      .replace(/^www\./, '')
      .replace(/\.(com|org|net|edu|gov|io|co)$/, '')
      .split('.')[0]
      .replace(/[-_]/g, ' ')
      .replace(/\b\w/g, l => l.toUpperCase());
  }

  private getTagColor(category: string): string {
    const colorMap: Record<string, string> = {
      'auto': '#3b82f6',
      'specific': '#10b981',
      'source': '#f59e0b',
      'temporal': '#8b5cf6',
      'sentiment': '#ef4444',
      'meta': '#6b7280',
      'language': '#06b6d4',
      'general': '#64748b'
    };
    
    return colorMap[category] || '#64748b';
  }
}