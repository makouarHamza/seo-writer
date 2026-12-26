import type { BlogPostConfig } from '../types';

export interface PromptPlaceholderMeta {
  token: string;
  label: string;
  group: 'Inputs' | 'Details' | 'Blocks';
  description: string;
}

export const PROMPT_PLACEHOLDERS: PromptPlaceholderMeta[] = [
  { token: '{{main_keyword}}', label: 'Main keyword', group: 'Inputs', description: 'Primary SEO target keyword' },
  { token: '{{custom_title}}', label: 'Custom title', group: 'Inputs', description: 'Optional preferred H1 title' },
  { token: '{{description}}', label: 'Description', group: 'Inputs', description: 'Full article brief (up to 50,000 chars)' },
  { token: '{{secondary_keywords}}', label: 'Secondary keywords', group: 'Inputs', description: 'Comma-separated semantic keywords' },
  { token: '{{language}}', label: 'Language', group: 'Inputs', description: 'Selected writing language' },
  { token: '{{target_country}}', label: 'Target country', group: 'Inputs', description: 'Audience country, currency, and spelling' },
  { token: '{{tone}}', label: 'Tone', group: 'Details', description: 'Selected or custom tone of voice' },
  { token: '{{point_of_view}}', label: 'Point of view', group: 'Details', description: 'Narrative perspective (1st/2nd/3rd)' },
  { token: '{{length}}', label: 'Length', group: 'Details', description: 'Target article word count range' },
  { token: '{{article_type}}', label: 'Article type', group: 'Details', description: 'Guide, review, how-to, listicle, etc.' },
  { token: '{{readability}}', label: 'Readability', group: 'Details', description: 'Target reading grade level' },
  { token: '{{brand_voice}}', label: 'Brand voice', group: 'Details', description: 'Custom brand style notes' },
  { token: '{{details_to_include}}', label: 'Required details', group: 'Details', description: 'Specific prices, hours, facts to include' },
  { token: '{{hook_brief}}', label: 'Opening hook', group: 'Details', description: 'Hook type and opening brief text' },
  { token: '{{youtube_topic}}', label: 'YouTube topic', group: 'Details', description: 'Video search query topic' },
  { token: '{{youtube_count}}', label: 'YouTube count', group: 'Details', description: 'Number of videos requested' },
  { token: '{{output_format}}', label: 'Output format', group: 'Details', description: 'Markdown, HTML, or FAQ Schema' },
  { token: '{{research_rules}}', label: 'Research rules', group: 'Blocks', description: 'Generated accuracy & anti-AI rules block' },
  { token: '{{seo_rules}}', label: 'SEO rules', group: 'Blocks', description: 'Generated heading, slug, and link rules block' },
  { token: '{{structure_rules}}', label: 'Structure rules', group: 'Blocks', description: 'Generated numbered outline & formatting block' },
  { token: '{{youtube_section}}', label: 'YouTube section', group: 'Blocks', description: 'Generated iframe embed & fallback block' },
  { token: '{{output_format_rules}}', label: 'Output rules', group: 'Blocks', description: 'Generated delivery order & schema block' },
];

export const DEFAULT_PROMPT_TEMPLATE = `You are an expert SEO content writer and local travel/subject-matter editor.
Write a complete, publish-ready SEO article using the inputs below.

## INPUTS
- Main keyword: {{main_keyword}}
{{custom_title_line}}
- Article description: {{description}}
{{secondary_keywords_line}}
- Language: {{language}}
- Target country/audience: {{target_country}}
- Tone: {{tone}}
{{point_of_view_line}}
- Length: {{length}}
{{article_type_line}}
{{readability_line}}
{{brand_voice_line}}
{{details_to_include_line}}

## RESEARCH RULES
{{research_rules}}

## SEO RULES
{{seo_rules}}

## REQUIRED STRUCTURE
{{structure_rules}}

## OUTPUT FORMAT
{{output_format_rules}}`;

export const DEFAULT_CONFIG: BlogPostConfig = {
  inputMode: 'keyword',
  keyword: 'Best Things to Do in Tokyo Japan',
  customTitle: '',
  useCustomTitle: false,
  description:
    'Comprehensive 2026 local travel guide for first-time and returning travelers. Highlights must-visit neighborhoods like Shibuya, Shinjuku, and Asakusa, hidden alleyway ramen spots, authentic tea ceremony experiences, budget tips, train transit advice, and day-trip recommendations.',
  secondaryKeywords:
    'Tokyo travel itinerary, Tokyo food guide, Tokyo subway pass, Tokyo hidden gems, Tokyo budget tips',
  language: 'English (US)',
  targetCountry: 'United States',
  articleType: "AUTO matched to Google's top 10",
  articleSize: "AUTO matched to Google's top 10",
  customWordCount: '',
  tone: 'Friendly',
  customTone: '',
  pointOfView: 'None',
  targetModel: 'Claude 3.7 Sonnet',
  textReadability: 'Grade 7-8',
  aiContentCleaning: 'Aggressive (Remove AI Clichés)',
  brandVoice: '',
  detailsToInclude:
    'Highlight Suica/Pasmo card updates, average budget per day ($80-$150 USD), and booking Shibuya Sky observatory tickets at sunset 4 weeks in advance.',

  contentScoreEnabled: true,
  searchDataEnabled: true,

  hookType: 'Statistical or Fact',
  customHookText:
    "Over 30 million travelers visit Tokyo annually, yet 70% spend hours lost in massive stations or miss Tokyo's richest neighborhood alleyways.",

  hasConclusion: true,
  hasTables: true,
  hasH3: true,
  hasLists: true,
  hasItalics: true,
  hasQuotes: true,
  hasKeyTakeaways: true,
  hasFAQ: true,
  hasBold: true,

  hasYouTubeVideo: true,
  youtubeTopicQuery: 'Top things to do in Tokyo 4k travel guide',
  youtubeVideoCount: 2,
  hasImages: true,
  hasLinks: true,
  hasSources: true,
  outputFormat: 'Markdown',
};

function buildResearchRules(config: BlogPostConfig): string {
  const lines: string[] = [
    '- Use only accurate, verifiable facts. If a detail (price, hours, address, date) is uncertain, search the web to verify it or mark it "[verify]". Never invent facts.',
    '- Use prices/currency, spelling, units and cultural references suited to the target country.',
    '- Write naturally in the chosen language, like a native speaker. No machine-translated feel.',
  ];

  if (config.aiContentCleaning && config.aiContentCleaning.toLowerCase().includes('aggressive')) {
    lines.push(
      '- Strict anti-AI writing style: Avoid robotic AI clichés and filler words (e.g., do NOT use "delve into", "tapestry", "testament to", "beacon", "in today\'s fast-paced world", "furthermore", "it\'s crucial to note", "nestled in"). Write with concrete verbs, lively cadence, and human personality.'
    );
  } else if (config.aiContentCleaning && config.aiContentCleaning.toLowerCase().includes('humanized')) {
    lines.push(
      '- Natural human cadence: Vary sentence lengths, avoid repetitive transitions, and favor direct, concrete examples over abstract filler.'
    );
  }

  if (config.searchDataEnabled) {
    lines.push(
      '- Search Data & Intent Alignment: Directly answer the search intent that triggers Google\'s AI Overview and "People Also Ask" boxes for this main query.'
    );
  }

  return lines.join('\n');
}

function buildSeoRules(config: BlogPostConfig): string {
  const lines: string[] = [
    '- SEO title (max 60 characters) containing the main keyword, plus a meta description (max 155 characters).',
    '- Suggest a clean URL slug.',
    '- Use the main keyword in the H1, the first 100 words, at least two H2s and the conclusion. Add related secondary keywords and semantic variations naturally. No keyword stuffing.',
    config.hasH3
      ? '- Use one H1, then H2 and H3 headings in a logical hierarchy.'
      : '- Use one H1, followed by clean H2 section headings in a logical hierarchy.',
    '- Keep paragraphs short (2-4 sentences). Use simple, clear sentences.',
  ];

  if (config.contentScoreEnabled) {
    lines.push(
      '- Match the depth, subtopic coverage, and search intent of the top-ranking pages for this keyword.'
    );
  }

  if (config.hasLinks) {
    lines.push(
      '- Add internal-link suggestions [anchor text -> suggested page] and 2-3 authoritative external-link suggestions.'
    );
  }

  return lines.join('\n');
}

function buildYouTubeInstruction(config: BlogPostConfig, stepNumber?: number): string {
  if (!config.hasYouTubeVideo) return '';
  const topic = config.youtubeTopicQuery?.trim() || config.keyword?.trim() || '[topic]';
  const videoCount = config.youtubeVideoCount || 2;
  const prefix = stepNumber ? `${stepNumber}. ` : '';
  return [
    `${prefix}Related YouTube video section: add an H2 "Watch: ${topic}" with ${videoCount === 1 ? '1 relevant YouTube video' : `${videoCount} relevant YouTube videos`}. Search the web for real, relevant, recent videos. Give the title, channel and full URL, plus an embed code:`,
    '   <iframe width="560" height="315" src="https://www.youtube.com/embed/VIDEO_ID" title="VIDEO TITLE" frameborder="0" allowfullscreen></iframe>',
    '   Include only videos you actually found. If you can\'t verify any, write "[Insert YouTube video: suggested search \\"…\\"]" instead of making up a link.',
  ].join('\n');
}

function buildHookBrief(config: BlogPostConfig): string {
  if (!config.hookType || config.hookType === 'None') return '';
  if (config.customHookText?.trim()) {
    return `Hook brief (${config.hookType}): "${config.customHookText.trim()}"`;
  }
  return `Hook brief: Use a compelling ${config.hookType} hook to capture attention in the opening sentence.`;
}

function buildStructureRules(config: BlogPostConfig, includeYouTube: boolean): string {
  const lines: string[] = [];
  let stepIndex = 1;

  lines.push(`${stepIndex++}. H1 title`);

  let introLine = `${stepIndex++}. Introduction (hook, what the reader will learn, main keyword)`;
  const hookBrief = buildHookBrief(config);
  if (hookBrief) {
    introLine += `\n   - Opening Hook: ${hookBrief}`;
  }
  lines.push(introLine);

  if (config.hasKeyTakeaways) {
    lines.push(`${stepIndex++}. Key Takeaways: a bulleted list of 5-6 short points`);
  }

  lines.push(`${stepIndex++}. Main body: 4-6 H2 sections (with H3 where useful) covering:`);
  lines.push('   - Practical info (hours, prices, location, how to get there, or equivalent for this topic)');
  lines.push('   - Background/history or explanation');
  lines.push('   - What to see/do/know, with tips');
  lines.push('   - Nearby options or related topics');

  if (config.hasTables) {
    lines.push(`${stepIndex++}. At least ONE comparison/info table (e.g., prices, hours, options) with a header row`);
  }

  if (config.hasLists) {
    lines.push(`${stepIndex++}. At least ONE bulleted list and ONE numbered list`);
  }

  const formattingRules: string[] = [];
  if (config.hasItalics) {
    formattingRules.push('Use *italics* for emphasis, key terms, foreign words or short tips.');
  }
  if (config.hasBold) {
    formattingRules.push('Use **bold** sparingly for important facts and key takeaways.');
  }
  if (config.hasQuotes) {
    formattingRules.push('Use blockquotes (`> ...`) for pro tips, warnings, or memorable expert advice.');
  }
  if (formattingRules.length > 0) {
    lines.push(`${stepIndex++}. ${formattingRules.join(' ')}`);
  }

  if (config.hasImages) {
    lines.push(
      `${stepIndex++}. Image suggestions: for each major section, give a suggested image description, descriptive alt text containing keywords, and a caption.`
    );
  }

  if (includeYouTube && config.hasYouTubeVideo) {
    lines.push(buildYouTubeInstruction(config, stepIndex++));
  }

  if (config.hasFAQ) {
    lines.push(
      `${stepIndex++}. FAQ: 5-6 questions people really search for, each with a direct 2-3 sentence answer (suitable for Google featured snippets / FAQ schema).`
    );
  }

  if (config.hasConclusion) {
    lines.push(`${stepIndex++}. Conclusion: a short summary, with the main keyword and a clear call to action.`);
  }

  return lines.join('\n');
}

function buildOutputFormatRules(config: BlogPostConfig): string {
  const lines: string[] = [];
  if (config.outputFormat === 'HTML') {
    lines.push(
      '- Deliver in semantic, clean HTML format with valid tags (h1, h2, h3, p, table, ul, ol, iframe, blockquote).'
    );
  } else if (config.outputFormat === 'Markdown + FAQ Schema') {
    lines.push('- Deliver in clean Markdown.');
    lines.push(
      '- At the very end of the article, provide a valid `<script type="application/ld+json">` snippet with FAQPage Schema matching the FAQ questions and answers.'
    );
  } else {
    lines.push('- Deliver in clean Markdown (or HTML if I ask).');
  }
  lines.push(
    '- Order: SEO title, meta description, slug, then the full article, then image list, then suggested internal/external links.'
  );
  lines.push('- Write 100% original content. Do not copy text from other websites.');

  if (config.hasSources) {
    lines.push('- At the end, list the sources you used.');
  }
  return lines.join('\n');
}

export function buildPlaceholderMap(
  config: BlogPostConfig,
  templateIncludesStandaloneYouTube: boolean = false
): Record<string, string> {
  const mainKw = config.keyword?.trim() || '[ADD KEYWORD]';
  const customTitle = config.useCustomTitle && config.customTitle?.trim() ? config.customTitle.trim() : '';
  const desc =
    config.description?.trim() ||
    (config.keyword?.trim()
      ? `In-depth, highly actionable article covering ${config.keyword.trim()}. Target audience seeking practical advice, verified facts, insider tips, and complete guidance.`
      : '[DESCRIBE THE ARTICLE: topic, angle, audience, key facts to include]');
  const secondaryKw = config.secondaryKeywords?.trim() || '';
  const activeTone = config.tone === 'Custom' && config.customTone?.trim() ? config.customTone.trim() : config.tone || 'Friendly';
  const lengthStr =
    config.articleSize === 'Custom' && config.customWordCount?.trim()
      ? `${config.customWordCount.trim()} words`
      : config.articleSize === "AUTO matched to Google's top 10"
        ? '1,800-2,500 words (comprehensively covering all top ranking subtopics)'
        : config.articleSize;
  const pov = config.pointOfView && config.pointOfView !== 'None' ? config.pointOfView : '';
  const articleType = config.articleType && config.articleType !== 'None' ? config.articleType : '';
  const readability = config.textReadability && config.textReadability !== 'None' ? config.textReadability : '';
  const brandVoice = config.brandVoice?.trim() || '';
  const details = config.detailsToInclude?.trim() || '';
  const youtubeTopic = config.youtubeTopicQuery?.trim() || config.keyword?.trim() || '[topic]';

  return {
    main_keyword: mainKw,
    custom_title: customTitle,
    custom_title_line: customTitle ? `- Preferred Article Title: ${customTitle}` : '',
    description: desc,
    secondary_keywords: secondaryKw,
    secondary_keywords_line: secondaryKw
      ? `- Secondary / Semantic keywords to include naturally: ${secondaryKw}`
      : '',
    language: config.language || 'English (US)',
    target_country: config.targetCountry || 'United States',
    tone: activeTone,
    point_of_view: pov,
    point_of_view_line: pov ? `- Point of view: ${pov}` : '',
    length: lengthStr,
    article_type: articleType,
    article_type_line: articleType ? `- Article type / Format: ${articleType}` : '',
    readability,
    readability_line: readability
      ? `- Reading level / Style: ${readability} (simple, punchy sentences, zero jargon without explanation)`
      : '',
    brand_voice: brandVoice,
    brand_voice_line: brandVoice ? `- Brand Voice guidelines: ${brandVoice}` : '',
    details_to_include: details,
    details_to_include_line: details ? `- Specific details / Facts that MUST be included: ${details}` : '',
    hook_brief: buildHookBrief(config),
    youtube_topic: youtubeTopic,
    youtube_count: String(config.youtubeVideoCount || 2),
    output_format: config.outputFormat || 'Markdown',
    research_rules: buildResearchRules(config),
    seo_rules: buildSeoRules(config),
    structure_rules: buildStructureRules(config, !templateIncludesStandaloneYouTube),
    youtube_section: buildYouTubeInstruction(config),
    output_format_rules: buildOutputFormatRules(config),
  };
}

export function generateClaudePrompt(config: BlogPostConfig, customTemplate?: string | null): string {
  const activeTemplate = customTemplate && customTemplate.trim().length > 0 ? customTemplate : DEFAULT_PROMPT_TEMPLATE;
  const hasStandaloneYouTube = activeTemplate.includes('{{youtube_section}}');
  const values = buildPlaceholderMap(config, hasStandaloneYouTube);

  const replaced = activeTemplate.replace(/\{\{([a-z_]+)\}\}/g, (match, key: string) => {
    if (Object.prototype.hasOwnProperty.call(values, key)) {
      return values[key];
    }
    return match;
  });

  // Clean up blank lines left behind by omitted optional *_line tokens
  return replaced
    .split('\n')
    .reduce<string[]>((acc, line) => {
      const isBlank = line.trim() === '';
      if (isBlank && (acc.length === 0 || acc[acc.length - 1].trim() === '')) {
        return acc;
      }
      acc.push(line);
      return acc;
    }, [])
    .join('\n')
    .trim();
}

export function estimatePromptMetrics(promptText: string) {
  const characters = promptText.length;
  const words = promptText.trim().split(/\s+/).filter(Boolean).length;
  const estimatedTokens = Math.round(characters / 4);
  return {
    characters,
    words,
    estimatedTokens,
  };
}

export function slugifyKeyword(keyword: string): string {
  return (keyword || 'seo-prompt')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'seo-prompt';
}

export function readStorageWithMigration(newKey: string, legacyKey: string): string | null {
  try {
    const current = localStorage.getItem(newKey);
    if (current !== null) return current;
    const legacy = localStorage.getItem(legacyKey);
    if (legacy !== null) {
      localStorage.setItem(newKey, legacy);
      return legacy;
    }
    return null;
  } catch {
    return null;
  }
}
