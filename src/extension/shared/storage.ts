// Storage Manager for WebNoteCollector Extension
// Handles IndexedDB operations and Chrome storage API

export interface Bookmark {
  id: string;
  url: string;
  title: string;
  content?: string;
  description?: string;
  favicon?: string;
  websiteId: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
  category: string;
  usageCount?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Website {
  id: string;
  domain: string;
  name: string;
  favicon?: string;
  bookmarkCount: number;
}

export interface UserConfig {
  id: string;
  storagePath?: string;
  userType: 'free' | 'premium';
  userName?: string;
  isPremium?: boolean;
  preferences: {
    autoTag: boolean;
    theme: 'light' | 'dark';
    viewMode: 'grid' | 'list';
    showFloatingButton: boolean;
  };
  createdAt: Date;
}

export class StorageManager {
  private dbName = 'WebNoteCollectorDB';
  private dbVersion = 1;
  private db: IDBDatabase | null = null;

  constructor() {
    this.initDB();
  }

  private async initDB(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };
      
      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        // Create bookmarks store
        if (!db.objectStoreNames.contains('bookmarks')) {
          const bookmarkStore = db.createObjectStore('bookmarks', { keyPath: 'id' });
          bookmarkStore.createIndex('url', 'url', { unique: false });
          bookmarkStore.createIndex('websiteId', 'websiteId', { unique: false });
          bookmarkStore.createIndex('createdAt', 'createdAt', { unique: false });
        }
        
        // Create tags store
        if (!db.objectStoreNames.contains('tags')) {
          const tagStore = db.createObjectStore('tags', { keyPath: 'id' });
          tagStore.createIndex('name', 'name', { unique: true });
          tagStore.createIndex('category', 'category', { unique: false });
        }
        
        // Create websites store
        if (!db.objectStoreNames.contains('websites')) {
          const websiteStore = db.createObjectStore('websites', { keyPath: 'id' });
          websiteStore.createIndex('domain', 'domain', { unique: true });
        }
        
        // Create bookmark_tags junction store
        if (!db.objectStoreNames.contains('bookmark_tags')) {
          const junctionStore = db.createObjectStore('bookmark_tags', { keyPath: ['bookmarkId', 'tagId'] });
          junctionStore.createIndex('bookmarkId', 'bookmarkId', { unique: false });
          junctionStore.createIndex('tagId', 'tagId', { unique: false });
        }
      };
    });
  }

  // Initialize default configuration
  async initializeDefaults(): Promise<void> {
    const defaultConfig: UserConfig = {
      id: 'default',
      userType: 'free',
      preferences: {
        autoTag: true,
        theme: 'light',
        viewMode: 'grid',
        showFloatingButton: true
      },
      createdAt: new Date()
    };
    
    // Store in Chrome storage
    await chrome.storage.sync.set({ userConfig: defaultConfig });
    
    // Initialize some default tags
    const defaultTags: Tag[] = [
      {
        id: 'tech',
        name: 'Technology',
        color: '#3b82f6',
        category: 'general',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'news',
        name: 'News',
        color: '#ef4444',
        category: 'general',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'tutorial',
        name: 'Tutorial',
        color: '#10b981',
        category: 'learning',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];
    
    for (const tag of defaultTags) {
      await this.saveTag(tag);
    }
    
    // Initialize some sample bookmarks for demonstration
    const sampleBookmarks: Bookmark[] = [
      {
        id: 'sample-1',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript',
        title: 'JavaScript | MDN',
        content: 'JavaScript (JS) is a lightweight, interpreted, or just-in-time compiled programming language with first-class functions.',
        description: 'Learn JavaScript with MDN Web Docs',
        favicon: 'https://developer.mozilla.org/favicon.ico',
        websiteId: 'mdn-web-docs',
        tags: ['tech', 'tutorial'],
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'sample-2',
        url: 'https://reactjs.org/',
        title: 'React – A JavaScript library for building user interfaces',
        content: 'React makes it painless to create interactive UIs. Design simple views for each state in your application.',
        description: 'A JavaScript library for building user interfaces',
        favicon: 'https://reactjs.org/favicon.ico',
        websiteId: 'react-js',
        tags: ['tech', 'tutorial'],
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'sample-3',
        url: 'https://www.typescriptlang.org/',
        title: 'TypeScript: JavaScript With Syntax For Types',
        content: 'TypeScript extends JavaScript by adding types to the language.',
        description: 'TypeScript is JavaScript with syntax for types',
        favicon: 'https://www.typescriptlang.org/favicon.ico',
        websiteId: 'typescript',
        tags: ['tech'],
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];
    
    // Create sample websites
    const sampleWebsites: Website[] = [
      {
        id: 'mdn-web-docs',
        domain: 'developer.mozilla.org',
        name: 'MDN Web Docs',
        favicon: 'https://developer.mozilla.org/favicon.ico',
        bookmarkCount: 1
      },
      {
        id: 'react-js',
        domain: 'reactjs.org',
        name: 'React',
        favicon: 'https://reactjs.org/favicon.ico',
        bookmarkCount: 1
      },
      {
        id: 'typescript',
        domain: 'typescriptlang.org',
        name: 'TypeScript',
        favicon: 'https://www.typescriptlang.org/favicon.ico',
        bookmarkCount: 1
      }
    ];
    
    // Save sample websites
    for (const website of sampleWebsites) {
      await this.saveWebsite(website);
    }
    
    // Save sample bookmarks
    for (const bookmark of sampleBookmarks) {
      await this.saveBookmark(bookmark);
    }
  }

  // Bookmark operations
  async saveBookmark(bookmark: Bookmark): Promise<void> {
    if (!this.db) await this.initDB();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['bookmarks'], 'readwrite');
      const store = transaction.objectStore('bookmarks');
      
      const request = store.put(bookmark);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getBookmark(id: string): Promise<Bookmark | null> {
    if (!this.db) await this.initDB();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['bookmarks'], 'readonly');
      const store = transaction.objectStore('bookmarks');
      
      const request = store.get(id);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  async getAllBookmarks(): Promise<Bookmark[]> {
    if (!this.db) await this.initDB();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['bookmarks'], 'readonly');
      const store = transaction.objectStore('bookmarks');
      
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async deleteBookmark(id: string): Promise<void> {
    if (!this.db) await this.initDB();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['bookmarks'], 'readwrite');
      const store = transaction.objectStore('bookmarks');
      
      const request = store.delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // Bookmark update operation
  async updateBookmark(bookmark: Bookmark): Promise<void> {
    bookmark.updatedAt = new Date();
    return this.saveBookmark(bookmark);
  }

  // Tag operations
  async saveTag(tag: Tag): Promise<void> {
    if (!this.db) await this.initDB();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['tags'], 'readwrite');
      const store = transaction.objectStore('tags');
      
      const request = store.put(tag);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getAllTags(): Promise<Tag[]> {
    if (!this.db) await this.initDB();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['tags'], 'readonly');
      const store = transaction.objectStore('tags');
      
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async deleteTag(id: string): Promise<void> {
    if (!this.db) await this.initDB();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['tags'], 'readwrite');
      const store = transaction.objectStore('tags');
      
      const request = store.delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getTag(id: string): Promise<Tag | null> {
    if (!this.db) await this.initDB();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['tags'], 'readonly');
      const store = transaction.objectStore('tags');
      
      const request = store.get(id);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  // Website operations
  async saveWebsite(website: Website): Promise<void> {
    if (!this.db) await this.initDB();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['websites'], 'readwrite');
      const store = transaction.objectStore('websites');
      
      const request = store.put(website);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getWebsiteByDomain(domain: string): Promise<Website | null> {
    if (!this.db) await this.initDB();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['websites'], 'readonly');
      const store = transaction.objectStore('websites');
      const index = store.index('domain');
      
      const request = index.get(domain);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  // Chrome storage operations
  async getUserConfig(): Promise<UserConfig | null> {
    const result = await chrome.storage.sync.get(['userConfig']);
    return result.userConfig || null;
  }

  async saveUserConfig(config: UserConfig): Promise<void> {
    await chrome.storage.sync.set({ userConfig: config });
  }

  // Bookmark-Tag relationship operations
  async addTagToBookmark(bookmarkId: string, tagId: string): Promise<void> {
    if (!this.db) await this.initDB();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['bookmark_tags'], 'readwrite');
      const store = transaction.objectStore('bookmark_tags');
      
      const request = store.put({ bookmarkId, tagId });
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async removeTagFromBookmark(bookmarkId: string, tagId: string): Promise<void> {
    if (!this.db) await this.initDB();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['bookmark_tags'], 'readwrite');
      const store = transaction.objectStore('bookmark_tags');
      
      const request = store.delete([bookmarkId, tagId]);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getBookmarksByTag(tagId: string): Promise<Bookmark[]> {
    if (!this.db) await this.initDB();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['bookmark_tags', 'bookmarks'], 'readonly');
      const junctionStore = transaction.objectStore('bookmark_tags');
      const bookmarkStore = transaction.objectStore('bookmarks');
      const index = junctionStore.index('tagId');
      
      const bookmarks: Bookmark[] = [];
      const request = index.openCursor(IDBKeyRange.only(tagId));
      
      request.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest).result;
        if (cursor) {
          const bookmarkRequest = bookmarkStore.get(cursor.value.bookmarkId);
          bookmarkRequest.onsuccess = () => {
            if (bookmarkRequest.result) {
              bookmarks.push(bookmarkRequest.result);
            }
            cursor.continue();
          };
        } else {
          resolve(bookmarks);
        }
      };
      
      request.onerror = () => reject(request.error);
    });
  }

  // Search operations
  async searchBookmarks(query: string): Promise<Bookmark[]> {
    const allBookmarks = await this.getAllBookmarks();
    const lowercaseQuery = query.toLowerCase();
    
    return allBookmarks.filter(bookmark => 
      bookmark.title.toLowerCase().includes(lowercaseQuery) ||
      bookmark.url.toLowerCase().includes(lowercaseQuery) ||
      (bookmark.content && bookmark.content.toLowerCase().includes(lowercaseQuery)) ||
      bookmark.tags.some(tag => tag.toLowerCase().includes(lowercaseQuery))
    );
  }

  async getBookmarksByWebsite(websiteId: string): Promise<Bookmark[]> {
    if (!this.db) await this.initDB();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['bookmarks'], 'readonly');
      const store = transaction.objectStore('bookmarks');
      const index = store.index('websiteId');
      
      const request = index.getAll(websiteId);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  // Batch operations
  async deleteMultipleBookmarks(ids: string[]): Promise<void> {
    if (!this.db) await this.initDB();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['bookmarks'], 'readwrite');
      const store = transaction.objectStore('bookmarks');
      
      let completed = 0;
      const total = ids.length;
      
      if (total === 0) {
        resolve();
        return;
      }
      
      ids.forEach(id => {
        const request = store.delete(id);
        request.onsuccess = () => {
          completed++;
          if (completed === total) {
            resolve();
          }
        };
        request.onerror = () => reject(request.error);
      });
    });
  }

  // Data export/import
  async exportData(): Promise<{bookmarks: Bookmark[], tags: Tag[], websites: Website[]}> {
    const [bookmarks, tags, websites] = await Promise.all([
      this.getAllBookmarks(),
      this.getAllTags(),
      this.getAllWebsites()
    ]);
    
    return { bookmarks, tags, websites };
  }

  async importData(data: {bookmarks: Bookmark[], tags: Tag[], websites: Website[]}): Promise<void> {
    // Import tags first
    for (const tag of data.tags) {
      await this.saveTag(tag);
    }
    
    // Import websites
    for (const website of data.websites) {
      await this.saveWebsite(website);
    }
    
    // Import bookmarks
    for (const bookmark of data.bookmarks) {
      await this.saveBookmark(bookmark);
    }
  }

  async getAllWebsites(): Promise<Website[]> {
    if (!this.db) await this.initDB();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['websites'], 'readonly');
      const store = transaction.objectStore('websites');
      
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  // Utility methods
  generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  extractDomain(url: string): string {
    try {
      return new URL(url).hostname;
    } catch {
      return 'unknown';
    }
  }
}