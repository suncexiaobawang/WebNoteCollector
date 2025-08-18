// Page Content Extractor for WebNoteCollector Extension
// Extracts relevant information from web pages

export interface PageData {
  url: string;
  title: string;
  content: string;
  favicon?: string;
  description?: string;
  keywords?: string[];
  author?: string;
  publishDate?: string;
  images?: string[];
}

export class PageExtractor {
  async extractPageData(): Promise<PageData> {
    const url = window.location.href;
    const title = this.extractTitle();
    const content = this.extractContent();
    const favicon = this.extractFavicon();
    const description = this.extractDescription();
    const keywords = this.extractKeywords();
    const author = this.extractAuthor();
    const publishDate = this.extractPublishDate();
    const images = this.extractImages();

    return {
      url,
      title,
      content,
      favicon,
      description,
      keywords,
      author,
      publishDate,
      images
    };
  }

  private extractTitle(): string {
    // Try multiple sources for title
    const sources = [
      () => document.querySelector('meta[property="og:title"]')?.getAttribute('content'),
      () => document.querySelector('meta[name="twitter:title"]')?.getAttribute('content'),
      () => document.querySelector('h1')?.textContent?.trim(),
      () => document.title
    ];

    for (const source of sources) {
      const title = source();
      if (title && title.trim()) {
        return title.trim();
      }
    }

    return document.title || 'Untitled';
  }

  private extractContent(): string {
    // Remove script and style elements
    const clone = document.cloneNode(true) as Document;
    const scripts = clone.querySelectorAll('script, style, nav, header, footer, aside');
    scripts.forEach(el => el.remove());

    // Try to find main content area
    const contentSelectors = [
      'article',
      'main',
      '[role="main"]',
      '.content',
      '.post-content',
      '.entry-content',
      '.article-content',
      '#content',
      '.main-content'
    ];

    for (const selector of contentSelectors) {
      const element = clone.querySelector(selector);
      if (element) {
        return this.cleanText(element.textContent || '');
      }
    }

    // Fallback to body content
    const bodyText = clone.body?.textContent || '';
    return this.cleanText(bodyText).substring(0, 2000); // Limit to 2000 chars
  }

  private extractFavicon(): string | undefined {
    // Try multiple favicon sources
    const sources = [
      () => document.querySelector('link[rel="icon"]')?.getAttribute('href'),
      () => document.querySelector('link[rel="shortcut icon"]')?.getAttribute('href'),
      () => document.querySelector('link[rel="apple-touch-icon"]')?.getAttribute('href'),
      () => '/favicon.ico'
    ];

    for (const source of sources) {
      const favicon = source();
      if (favicon) {
        return this.resolveUrl(favicon);
      }
    }

    return undefined;
  }

  private extractDescription(): string | undefined {
    const sources = [
      () => document.querySelector('meta[property="og:description"]')?.getAttribute('content'),
      () => document.querySelector('meta[name="twitter:description"]')?.getAttribute('content'),
      () => document.querySelector('meta[name="description"]')?.getAttribute('content')
    ];

    for (const source of sources) {
      const description = source();
      if (description && description.trim()) {
        return description.trim();
      }
    }

    return undefined;
  }

  private extractKeywords(): string[] {
    const keywordsMeta = document.querySelector('meta[name="keywords"]')?.getAttribute('content');
    if (keywordsMeta) {
      return keywordsMeta.split(',').map(k => k.trim()).filter(k => k.length > 0);
    }

    // Extract keywords from content
    const content = this.extractContent();
    const words = content.toLowerCase().match(/\b\w{4,}\b/g) || [];
    const wordCount = new Map<string, number>();
    
    words.forEach(word => {
      if (!this.isStopWord(word)) {
        wordCount.set(word, (wordCount.get(word) || 0) + 1);
      }
    });

    // Return top 10 most frequent words
    return Array.from(wordCount.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([word]) => word);
  }

  private extractAuthor(): string | undefined {
    const sources = [
      () => document.querySelector('meta[name="author"]')?.getAttribute('content'),
      () => document.querySelector('meta[property="article:author"]')?.getAttribute('content'),
      () => document.querySelector('[rel="author"]')?.textContent,
      () => document.querySelector('.author')?.textContent,
      () => document.querySelector('.byline')?.textContent
    ];

    for (const source of sources) {
      const author = source();
      if (author && author.trim()) {
        return author.trim();
      }
    }

    return undefined;
  }

  private extractPublishDate(): string | undefined {
    const sources = [
      () => document.querySelector('meta[property="article:published_time"]')?.getAttribute('content'),
      () => document.querySelector('meta[name="date"]')?.getAttribute('content'),
      () => document.querySelector('time[datetime]')?.getAttribute('datetime'),
      () => document.querySelector('time')?.textContent,
      () => document.querySelector('.date')?.textContent,
      () => document.querySelector('.published')?.textContent
    ];

    for (const source of sources) {
      const date = source();
      if (date && date.trim()) {
        return date.trim();
      }
    }

    return undefined;
  }

  private extractImages(): string[] {
    const images: string[] = [];
    
    // Get Open Graph image
    const ogImage = document.querySelector('meta[property="og:image"]')?.getAttribute('content');
    if (ogImage) {
      images.push(this.resolveUrl(ogImage));
    }

    // Get Twitter image
    const twitterImage = document.querySelector('meta[name="twitter:image"]')?.getAttribute('content');
    if (twitterImage) {
      images.push(this.resolveUrl(twitterImage));
    }

    // Get images from content
    const contentImages = document.querySelectorAll('article img, main img, .content img');
    contentImages.forEach(img => {
      const src = img.getAttribute('src');
      if (src && !images.includes(src)) {
        images.push(this.resolveUrl(src));
      }
    });

    return images.slice(0, 5); // Limit to 5 images
  }

  private cleanText(text: string): string {
    return text
      .replace(/\s+/g, ' ') // Replace multiple whitespace with single space
      .replace(/\n+/g, ' ') // Replace newlines with space
      .trim();
  }

  private resolveUrl(url: string): string {
    try {
      return new URL(url, window.location.href).href;
    } catch {
      return url;
    }
  }

  private isStopWord(word: string): boolean {
    const stopWords = new Set([
      'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with',
      'by', 'from', 'up', 'about', 'into', 'through', 'during', 'before', 'after',
      'above', 'below', 'between', 'among', 'this', 'that', 'these', 'those', 'i',
      'me', 'my', 'myself', 'we', 'our', 'ours', 'ourselves', 'you', 'your', 'yours',
      'yourself', 'yourselves', 'he', 'him', 'his', 'himself', 'she', 'her', 'hers',
      'herself', 'it', 'its', 'itself', 'they', 'them', 'their', 'theirs', 'themselves',
      'what', 'which', 'who', 'whom', 'whose', 'this', 'that', 'these', 'those', 'am',
      'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'having',
      'do', 'does', 'did', 'doing', 'will', 'would', 'could', 'should', 'may', 'might',
      'must', 'can', 'shall'
    ]);
    
    return stopWords.has(word.toLowerCase());
  }
}