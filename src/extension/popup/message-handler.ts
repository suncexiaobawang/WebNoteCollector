// Popup Message Handler - Wrapper for MessageHandler with popup-specific methods
// Provides simplified interface for popup components

import { MessageHandler, Message, MessageResponse } from '../shared/message-handler';
import { Bookmark, Tag, UserConfig } from '../shared/storage';

export interface PopupBookmarkData {
  url: string;
  title: string;
  content?: string;
  description?: string;
  favicon?: string;
  tags: string[];
  notes?: string;
}

export interface SearchFilters {
  query?: string;
  tags?: string[];
  limit?: number;
  offset?: number;
}

export interface SearchResult {
  bookmarks: Bookmark[];
  total: number;
}

export class PopupMessageHandler {
  constructor(_messageHandler?: MessageHandler) {
    // MessageHandler not used in popup context
    // All communication goes through chrome.runtime.sendMessage
  }

  // Send message to background script
  private async sendMessage(message: Message): Promise<MessageResponse> {
    return new Promise((resolve) => {
      chrome.runtime.sendMessage(message, (response: MessageResponse) => {
        resolve(response);
      });
    });
  }

  // Get user configuration
  async getUserConfig(): Promise<UserConfig | null> {
    const response = await this.sendMessage({ type: 'GET_USER_CONFIG' });
    return response.success ? response.data : null;
  }

  // Get bookmarks with filters
  async getBookmarks(filters: SearchFilters = {}): Promise<SearchResult> {
    const response = await this.sendMessage({ 
      type: 'GET_BOOKMARKS', 
      data: filters 
    });
    
    if (response.success) {
      return {
        bookmarks: response.data || [],
        total: response.data?.length || 0
      };
    }
    
    return { bookmarks: [], total: 0 };
  }

  // Get all tags
  async getTags(): Promise<Tag[]> {
    const response = await this.sendMessage({ type: 'GET_TAGS' });
    return response.success ? response.data || [] : [];
  }

  // Search bookmarks
  async searchBookmarks(filters: SearchFilters): Promise<SearchResult> {
    const response = await this.sendMessage({ 
      type: 'SEARCH_BOOKMARKS', 
      data: { query: filters.query || '' } 
    });
    
    if (response.success) {
      let bookmarks = response.data || [];
      
      // Apply tag filters client-side
      if (filters.tags && filters.tags.length > 0) {
        bookmarks = bookmarks.filter((bookmark: Bookmark) => 
          filters.tags!.some(tag => bookmark.tags.includes(tag))
        );
      }
      
      return {
        bookmarks,
        total: bookmarks.length
      };
    }
    
    return { bookmarks: [], total: 0 };
  }

  // Delete bookmark
  async deleteBookmark(id: string): Promise<boolean> {
    const response = await this.sendMessage({ 
      type: 'DELETE_BOOKMARK', 
      data: { id } 
    });
    return response.success;
  }

  // Update bookmark
  async updateBookmark(id: string, data: Partial<PopupBookmarkData>): Promise<boolean> {
    const response = await this.sendMessage({ 
      type: 'UPDATE_BOOKMARK', 
      data: { id, ...data } 
    });
    return response.success;
  }

  // Save new bookmark
  async saveBookmark(data: PopupBookmarkData): Promise<boolean> {
    const response = await this.sendMessage({ 
      type: 'SAVE_BOOKMARK', 
      data 
    });
    return response.success;
  }

  // Extract page content from current tab
  async extractPageContent(tabId: number): Promise<any> {
    const response = await this.sendMessage({ 
      type: 'EXTRACT_PAGE_CONTENT',
      tabId 
    });
    return response.success ? response.data : null;
  }

  // Analyze page content
  async analyzePage(pageData: any): Promise<any> {
    const response = await this.sendMessage({ 
      type: 'ANALYZE_PAGE', 
      data: pageData 
    });
    return response.success ? response.data : null;
  }

  // Export data
  async exportData(): Promise<any> {
    const response = await this.sendMessage({ type: 'EXPORT_DATA' });
    return response.success ? response.data : null;
  }

  // Import data
  async importData(data: any): Promise<boolean> {
    const response = await this.sendMessage({ 
      type: 'IMPORT_DATA', 
      data 
    });
    return response.success;
  }
}