// AI Tag Service for WebNoteCollector Extension
// Provides AI-powered tag generation for bookmarks

import { PageData } from './page-extractor';

export interface TagSuggestion {
  tag: string;
  confidence: number;
  category: string;
}

export interface AIAnalysisResult {
  tags: TagSuggestion[];
  category: string;
  summary?: string;
}

export class AITagService {
  private readonly freeUserKeywords = new Map<string, string[]>([
    // Technology keywords
    ['technology', ['javascript', 'python', 'react', 'vue', 'angular', 'node', 'api', 'database', 'sql', 'nosql', 'mongodb', 'mysql', 'postgresql', 'redis', 'docker', 'kubernetes', 'aws', 'azure', 'gcp', 'cloud', 'serverless', 'microservices', 'devops', 'ci/cd', 'git', 'github', 'gitlab', 'programming', 'coding', 'development', 'software', 'web', 'mobile', 'ios', 'android', 'flutter', 'react native']],
    
    // Learning keywords
    ['learning', ['tutorial', 'guide', 'course', 'lesson', 'education', 'training', 'workshop', 'documentation', 'manual', 'reference', 'example', 'demo', 'sample', 'how-to', 'step-by-step', 'beginner', 'advanced', 'tips', 'tricks', 'best practices']],
    
    // News keywords
    ['news', ['news', 'article', 'report', 'update', 'announcement', 'release', 'breaking', 'latest', 'current', 'today', 'yesterday', 'recent', 'trending', 'popular', 'viral', 'headline', 'story', 'coverage', 'analysis', 'opinion', 'editorial']],
    
    // Business keywords
    ['business', ['business', 'startup', 'entrepreneur', 'company', 'corporate', 'finance', 'investment', 'funding', 'venture', 'capital', 'market', 'economy', 'industry', 'commerce', 'trade', 'sales', 'marketing', 'strategy', 'management', 'leadership']],
    
    // Design keywords
    ['design', ['design', 'ui', 'ux', 'interface', 'user experience', 'graphic', 'visual', 'creative', 'art', 'illustration', 'typography', 'color', 'layout', 'wireframe', 'prototype', 'mockup', 'figma', 'sketch', 'adobe', 'photoshop']],
    
    // Science keywords
    ['science', ['science', 'research', 'study', 'experiment', 'data', 'analysis', 'statistics', 'machine learning', 'ai', 'artificial intelligence', 'deep learning', 'neural network', 'algorithm', 'mathematics', 'physics', 'chemistry', 'biology', 'medicine', 'health']],
    
    // Entertainment keywords
    ['entertainment', ['movie', 'film', 'tv', 'television', 'series', 'show', 'music', 'song', 'album', 'artist', 'band', 'game', 'gaming', 'video game', 'sport', 'sports', 'football', 'basketball', 'soccer', 'entertainment', 'celebrity', 'culture', 'lifestyle']],
    
    // Tools keywords
    ['tools', ['tool', 'software', 'app', 'application', 'utility', 'plugin', 'extension', 'library', 'framework', 'platform', 'service', 'resource', 'generator', 'converter', 'editor', 'ide', 'browser', 'chrome', 'firefox', 'safari']]
  ]);

  async analyzeContent(pageData: PageData, userType: 'free' | 'premium' = 'free'): Promise<AIAnalysisResult> {
    if (userType === 'free') {
      return this.analyzeFreeUser(pageData);
    } else {
      return this.analyzePremiumUser(pageData);
    }
  }

  private async analyzeFreeUser(pageData: PageData): Promise<AIAnalysisResult> {
    const { title, url, description, keywords } = pageData;
    const text = `${title} ${description || ''} ${keywords?.join(' ') || ''}`.toLowerCase();
    
    const suggestions: TagSuggestion[] = [];
    let primaryCategory = 'general';
    let maxCategoryScore = 0;

    // Analyze against keyword categories
    for (const [category, categoryKeywords] of this.freeUserKeywords) {
      let categoryScore = 0;
      const matchedKeywords: string[] = [];

      for (const keyword of categoryKeywords) {
        if (text.includes(keyword.toLowerCase())) {
          categoryScore += this.calculateKeywordWeight(keyword);
          matchedKeywords.push(keyword);
        }
      }

      if (categoryScore > maxCategoryScore) {
        maxCategoryScore = categoryScore;
        primaryCategory = category;
      }

      // Add category-specific tags
      if (matchedKeywords.length > 0) {
        suggestions.push({
          tag: category,
          confidence: Math.min(categoryScore / 10, 1),
          category: 'auto'
        });

        // Add specific matched keywords as tags
        matchedKeywords.slice(0, 3).forEach(keyword => {
          suggestions.push({
            tag: keyword,
            confidence: 0.8,
            category: 'specific'
          });
        });
      }
    }

    // Add domain-based tags
    const domain = this.extractDomain(url);
    const domainTag = this.getDomainTag(domain);
    if (domainTag) {
      suggestions.push({
        tag: domainTag,
        confidence: 0.9,
        category: 'source'
      });
    }

    // Add time-based tags
    const timeTag = this.getTimeBasedTag();
    suggestions.push({
      tag: timeTag,
      confidence: 0.7,
      category: 'temporal'
    });

    // Sort by confidence and remove duplicates
    const uniqueTags = new Map<string, TagSuggestion>();
    suggestions.forEach(suggestion => {
      const existing = uniqueTags.get(suggestion.tag);
      if (!existing || existing.confidence < suggestion.confidence) {
        uniqueTags.set(suggestion.tag, suggestion);
      }
    });

    return {
      tags: Array.from(uniqueTags.values())
        .sort((a, b) => b.confidence - a.confidence)
        .slice(0, 8), // Limit to 8 tags for free users
      category: primaryCategory
    };
  }

  private async analyzePremiumUser(pageData: PageData): Promise<AIAnalysisResult> {
    // For premium users, we would integrate with OpenAI API or similar
    // For now, we'll use an enhanced version of the free analysis
    const freeResult = await this.analyzeFreeUser(pageData);
    
    // Enhanced analysis for premium users
    const enhancedTags = await this.enhanceWithContentAnalysis(pageData);
    const summary = this.generateSummary(pageData);
    
    return {
      tags: [...freeResult.tags, ...enhancedTags]
        .sort((a, b) => b.confidence - a.confidence)
        .slice(0, 15), // More tags for premium users
      category: freeResult.category,
      summary
    };
  }

  private async enhanceWithContentAnalysis(pageData: PageData): Promise<TagSuggestion[]> {
    const { content, title } = pageData;
    const text = `${title} ${content}`.toLowerCase();
    
    const suggestions: TagSuggestion[] = [];
    
    // Sentiment analysis (simplified)
    const sentiment = this.analyzeSentiment(text);
    suggestions.push({
      tag: sentiment,
      confidence: 0.6,
      category: 'sentiment'
    });
    
    // Content length analysis
    const lengthTag = this.getContentLengthTag(content.length);
    suggestions.push({
      tag: lengthTag,
      confidence: 0.5,
      category: 'meta'
    });
    
    // Language detection (simplified)
    const language = this.detectLanguage(text);
    if (language !== 'english') {
      suggestions.push({
        tag: language,
        confidence: 0.8,
        category: 'language'
      });
    }
    
    return suggestions;
  }

  private calculateKeywordWeight(keyword: string): number {
    // Longer, more specific keywords get higher weight
    const baseWeight = Math.min(keyword.length / 5, 3);
    
    // Boost certain high-value keywords
    const highValueKeywords = ['tutorial', 'guide', 'documentation', 'api', 'framework'];
    const boost = highValueKeywords.includes(keyword.toLowerCase()) ? 2 : 1;
    
    return baseWeight * boost;
  }

  private extractDomain(url: string): string {
    try {
      return new URL(url).hostname.replace('www.', '');
    } catch {
      return 'unknown';
    }
  }

  private getDomainTag(domain: string): string | null {
    const domainTags = new Map([
      ['github.com', 'github'],
      ['stackoverflow.com', 'stackoverflow'],
      ['medium.com', 'medium'],
      ['dev.to', 'dev.to'],
      ['youtube.com', 'youtube'],
      ['twitter.com', 'twitter'],
      ['linkedin.com', 'linkedin'],
      ['reddit.com', 'reddit'],
      ['hackernews.com', 'hackernews'],
      ['news.ycombinator.com', 'hackernews'],
      ['wikipedia.org', 'wikipedia'],
      ['mdn.mozilla.org', 'mdn'],
      ['w3schools.com', 'w3schools']
    ]);
    
    return domainTags.get(domain) || null;
  }

  private getTimeBasedTag(): string {
    const now = new Date();
    const hour = now.getHours();
    
    if (hour >= 6 && hour < 12) return 'morning-read';
    if (hour >= 12 && hour < 18) return 'afternoon-read';
    if (hour >= 18 && hour < 22) return 'evening-read';
    return 'late-night-read';
  }

  private analyzeSentiment(text: string): string {
    const positiveWords = ['good', 'great', 'excellent', 'amazing', 'awesome', 'best', 'love', 'perfect', 'wonderful'];
    const negativeWords = ['bad', 'terrible', 'awful', 'worst', 'hate', 'horrible', 'disappointing', 'poor'];
    
    let positiveScore = 0;
    let negativeScore = 0;
    
    positiveWords.forEach(word => {
      if (text.includes(word)) positiveScore++;
    });
    
    negativeWords.forEach(word => {
      if (text.includes(word)) negativeScore++;
    });
    
    if (positiveScore > negativeScore) return 'positive';
    if (negativeScore > positiveScore) return 'negative';
    return 'neutral';
  }

  private getContentLengthTag(length: number): string {
    if (length < 500) return 'quick-read';
    if (length < 2000) return 'medium-read';
    return 'long-read';
  }

  private detectLanguage(text: string): string {
    // Very simplified language detection
    const commonEnglishWords = ['the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by'];
    const englishWordCount = commonEnglishWords.reduce((count, word) => {
      return count + (text.split(word).length - 1);
    }, 0);
    
    // If less than 5 common English words found in a reasonable text, might be non-English
    if (text.length > 200 && englishWordCount < 5) {
      return 'non-english';
    }
    
    return 'english';
  }

  private generateSummary(pageData: PageData): string {
    const { title, content, description } = pageData;
    
    // Use description if available, otherwise create from content
    if (description && description.length > 50) {
      return description;
    }
    
    // Extract first meaningful sentence from content
    const sentences = content.split(/[.!?]+/);
    const meaningfulSentence = sentences.find(s => s.trim().length > 50);
    
    if (meaningfulSentence) {
      return meaningfulSentence.trim().substring(0, 200) + '...';
    }
    
    return `Content from: ${title}`;
  }

  // Method to get suggested tags based on existing user tags
  async getSuggestedTags(existingTags: string[], pageData: PageData): Promise<string[]> {
    const analysis = await this.analyzeContent(pageData);
    const suggestedTags = analysis.tags.map(t => t.tag);
    
    // Filter out tags that already exist
    return suggestedTags.filter(tag => !existingTags.includes(tag));
  }

  // Enhanced keyword extraction using TF-IDF-like approach
  extractKeywords(text: string, maxKeywords: number = 10): string[] {
    // Remove common stop words
    const stopWords = new Set([
      'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by',
      'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has',
      'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might',
      'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they'
    ]);

    // Extract words and count frequency
    const words = text.toLowerCase()
      .replace(/[^a-zA-Z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 2 && !stopWords.has(word));

    const wordFreq = new Map<string, number>();
    words.forEach(word => {
      wordFreq.set(word, (wordFreq.get(word) || 0) + 1);
    });

    // Sort by frequency and return top keywords
    return Array.from(wordFreq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, maxKeywords)
      .map(([word]) => word);
  }

  // Smart tag recommendation based on user's tagging history
  async getSmartTagRecommendations(
    pageData: PageData, 
    userTagHistory: { tag: string; frequency: number }[],
    userType: 'free' | 'premium' = 'free'
  ): Promise<TagSuggestion[]> {
    const baseAnalysis = await this.analyzeContent(pageData, userType);
    const recommendations: TagSuggestion[] = [...baseAnalysis.tags];

    // Add personalized recommendations based on user history
    const personalizedTags = this.getPersonalizedTags(pageData, userTagHistory);
    recommendations.push(...personalizedTags);

    // Remove duplicates and sort by confidence
    const uniqueTags = new Map<string, TagSuggestion>();
    recommendations.forEach(suggestion => {
      const existing = uniqueTags.get(suggestion.tag);
      if (!existing || existing.confidence < suggestion.confidence) {
        uniqueTags.set(suggestion.tag, suggestion);
      }
    });

    return Array.from(uniqueTags.values())
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, userType === 'premium' ? 15 : 8);
  }

  private getPersonalizedTags(
    pageData: PageData, 
    userTagHistory: { tag: string; frequency: number }[]
  ): TagSuggestion[] {
    const { title, content } = pageData;
    const text = `${title} ${content}`.toLowerCase();
    const suggestions: TagSuggestion[] = [];

    // Find tags from user history that might be relevant
    userTagHistory.forEach(({ tag, frequency }) => {
      const relevanceScore = this.calculateTagRelevance(text, tag);
      if (relevanceScore > 0.3) {
        const confidence = Math.min(relevanceScore * (frequency / 10), 0.9);
        suggestions.push({
          tag,
          confidence,
          category: 'personalized'
        });
      }
    });

    return suggestions;
  }

  private calculateTagRelevance(text: string, tag: string): number {
    const tagWords = tag.toLowerCase().split(/[-_\s]+/);
    let relevanceScore = 0;

    tagWords.forEach(word => {
      if (text.includes(word)) {
        relevanceScore += 0.3;
      }
      // Check for partial matches
      const regex = new RegExp(`\\b\\w*${word}\\w*\\b`, 'gi');
      const matches = text.match(regex);
      if (matches) {
        relevanceScore += matches.length * 0.1;
      }
    });

    return Math.min(relevanceScore, 1);
  }



  // Batch analysis for multiple pages
  async batchAnalyze(pagesData: PageData[], userType: 'free' | 'premium' = 'free'): Promise<AIAnalysisResult[]> {
    const results: AIAnalysisResult[] = [];
    
    for (const pageData of pagesData) {
      try {
        const result = await this.analyzeContent(pageData, userType);
        results.push(result);
      } catch (error) {
        console.error('Error analyzing page:', pageData.url, error);
        // Add fallback result
        results.push({
          tags: [{ tag: 'untagged', confidence: 0.5, category: 'fallback' }],
          category: 'general'
        });
      }
    }
    
    return results;
  }

  // Get trending tags based on recent analysis
  getTrendingTags(recentAnalyses: AIAnalysisResult[]): { tag: string; count: number }[] {
    const tagCounts = new Map<string, number>();
    
    recentAnalyses.forEach(analysis => {
      analysis.tags.forEach(tagSuggestion => {
        const count = tagCounts.get(tagSuggestion.tag) || 0;
        tagCounts.set(tagSuggestion.tag, count + 1);
      });
    });
    
    return Array.from(tagCounts.entries())
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 20);
  }
}