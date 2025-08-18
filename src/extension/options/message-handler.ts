// Options Message Handler - Wrapper for MessageHandler with options-specific methods
// Provides simplified interface for options components

import { MessageHandler, Message, MessageResponse } from '../shared/message-handler';
import { Bookmark, Tag, UserConfig } from '../shared/storage';

export class OptionsMessageHandler {
  constructor(_messageHandler?: MessageHandler) {
    // MessageHandler not used in options context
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

  // Update user configuration
  async updateUserConfig(updates: Partial<UserConfig>): Promise<boolean> {
    const response = await this.sendMessage({ 
      type: 'UPDATE_USER_CONFIG', 
      data: updates 
    });
    return response.success;
  }

  // Get all bookmarks
  async getAllBookmarks(): Promise<Bookmark[]> {
    const response = await this.sendMessage({ type: 'GET_BOOKMARKS' });
    return response.success ? response.data || [] : [];
  }

  // Get all tags
  async getAllTags(): Promise<Tag[]> {
    const response = await this.sendMessage({ type: 'GET_TAGS' });
    return response.success ? response.data || [] : [];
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
  async updateBookmark(id: string, updates: Partial<Bookmark>): Promise<boolean> {
    const response = await this.sendMessage({ 
      type: 'UPDATE_BOOKMARK', 
      data: { id, ...updates } 
    });
    return response.success;
  }

  // Save tag
  async saveTag(tagData: { name: string; color?: string }): Promise<Tag | null> {
    const response = await this.sendMessage({ 
      type: 'CREATE_TAG', 
      data: tagData 
    });
    return response.success ? response.data : null;
  }

  // Update tag
  async updateTag(id: string, updates: { name?: string; color?: string }): Promise<boolean> {
    const response = await this.sendMessage({ 
      type: 'UPDATE_TAG', 
      data: { id, ...updates } 
    });
    return response.success;
  }

  // Delete tag
  async deleteTag(id: string): Promise<boolean> {
    const response = await this.sendMessage({ 
      type: 'DELETE_TAG', 
      data: { id } 
    });
    return response.success;
  }

  // Export data
  async exportData(): Promise<any> {
    const response = await this.sendMessage({ type: 'EXPORT_DATA' });
    return response.success ? response.data : null;
  }

  // Import data
  async importData(data: { bookmarks: Bookmark[]; tags: Tag[] }): Promise<boolean> {
    const response = await this.sendMessage({ 
      type: 'IMPORT_DATA', 
      data 
    });
    return response.success;
  }
}