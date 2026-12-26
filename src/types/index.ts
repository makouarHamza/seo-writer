export interface BlogPostConfig {
  inputMode: 'keyword' | 'description';
  keyword: string;
  customTitle: string;
  useCustomTitle: boolean;
  description: string;
  secondaryKeywords: string;
  language: string;
  targetCountry: string;
  articleType: string;
  articleSize: string;
  customWordCount: string;
  tone: string;
  customTone: string;
  pointOfView: string;
  targetModel: string;
  textReadability: string;
  aiContentCleaning: string;
  brandVoice: string;
  detailsToInclude: string;
  
  // Feature Cards
  contentScoreEnabled: boolean;
  searchDataEnabled: boolean;
  
  // Hook Brief
  hookType: 'Question' | 'Statistical or Fact' | 'Quotation' | 'Anecdotal or Story' | 'Personal or Emotional' | 'Custom' | 'None';
  customHookText: string;
  
  // Structure Toggles
  hasConclusion: boolean;
  hasTables: boolean;
  hasH3: boolean;
  hasLists: boolean;
  hasItalics: boolean;
  hasQuotes: boolean;
  hasKeyTakeaways: boolean;
  hasFAQ: boolean;
  hasBold: boolean;
  
  // Media & Extras
  hasYouTubeVideo: boolean;
  youtubeTopicQuery: string;
  youtubeVideoCount: number;
  hasImages: boolean;
  hasLinks: boolean;
  hasSources: boolean;
  outputFormat: 'Markdown' | 'HTML' | 'Markdown + FAQ Schema';
}

export interface SavedTemplate {
  id: string;
  name: string;
  description?: string;
  createdAt: number;
  config: BlogPostConfig;
}
