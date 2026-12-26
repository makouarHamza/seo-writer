import type { SavedTemplate } from '../types';
import { DEFAULT_CONFIG } from '../utils/promptGenerator';

export const BUILT_IN_PRESETS: SavedTemplate[] = [
  {
    id: 'preset-travel-guide',
    name: 'Local Travel Guide',
    description:
      'City guides, local attractions, neighborhood tours, and food trails with YouTube embeds and transit tables.',
    createdAt: Date.now(),
    config: {
      ...DEFAULT_CONFIG,
      inputMode: 'keyword',
      keyword: 'Best Things to Do in Kyoto Japan 2026',
      useCustomTitle: true,
      customTitle: '15 Unforgettable Things to Do in Kyoto: Local Guide',
      description:
        'Comprehensive travel guide covering Gion, Arashiyama bamboo forest, Fushimi Inari, hidden tea houses, temple etiquette, JR rail passes, and budget dining tips.',
      secondaryKeywords:
        'Kyoto travel itinerary, Kyoto temples, Kyoto food guide, Kyoto day trips, Kyoto travel budget',
      articleType: 'Travel Guide / Local Itinerary',
      articleSize: 'In-depth (2,500 - 3,500 words)',
      tone: 'Friendly',
      detailsToInclude:
        'Include IC card transit tips, early morning crowd avoidance advice (arrive at Fushimi Inari before 7:30 AM), average matcha cafe prices (800-1,200 JPY), and recommended 3-day itinerary.',
      hookType: 'Statistical or Fact',
      customHookText:
        'While over 10 million tourists visit Kyoto every year, fewer than 15% discover the quiet zen gardens and evening lantern alleys just blocks away from the packed main streets.',
      hasYouTubeVideo: true,
      youtubeTopicQuery: 'Kyoto travel guide 4k itinerary walking tour',
      youtubeVideoCount: 2,
      hasTables: true,
      hasFAQ: true,
      hasImages: true,
      hasKeyTakeaways: true,
    },
  },
  {
    id: 'preset-saas-review',
    name: 'SaaS & Tool Comparison',
    description:
      'High-intent B2B SEO prompt with feature matrix tables, pricing plans, workflow steps, and software walkthrough embeds.',
    createdAt: Date.now(),
    config: {
      ...DEFAULT_CONFIG,
      inputMode: 'keyword',
      keyword: 'Best AI Video Generators for Marketing 2026',
      useCustomTitle: true,
      customTitle: 'Top 7 AI Video Generators in 2026: Tested & Compared',
      description:
        'Direct head-to-head comparison evaluating video generation quality, lip-sync precision, rendering speed, monthly pricing tiers, commercial rights, and enterprise API capabilities.',
      secondaryKeywords:
        'text to video AI, AI video editing software, marketing video generator, Sora alternative, Runway vs Kling',
      articleType: 'Comparison & Review',
      articleSize: 'Standard (1,800 - 2,500 words)',
      tone: 'Authoritative & Expert',
      pointOfView: 'First person plural (We, us, our)',
      detailsToInclude:
        'Compare pricing tiers (free trial limitations, credit limits, 1080p vs 4K exports), benchmark render times for a 60-second clip, and highlight customer support responsiveness.',
      hookType: 'Question',
      customHookText:
        'Are AI video tools actually ready to replace your marketing video production workflow, or are they still producing uncanny-valley clips that damage your brand credibility?',
      hasYouTubeVideo: true,
      youtubeTopicQuery: 'Best AI video generator comparison testing workflow',
      youtubeVideoCount: 1,
      hasTables: true,
      hasFAQ: true,
      hasImages: true,
    },
  },
  {
    id: 'preset-how-to-tutorial',
    name: 'Step-by-Step Tutorial',
    description:
      'Action-oriented tutorial with prerequisite checklist, numbered guidance, troubleshooting tables, and video demos.',
    createdAt: Date.now(),
    config: {
      ...DEFAULT_CONFIG,
      inputMode: 'keyword',
      keyword: 'How to Build an SEO Content Strategy from Scratch',
      useCustomTitle: false,
      customTitle: '',
      description:
        'Actionable step-by-step blueprint for content managers and founders to find low-competition keywords, map search intent, produce pillar pages, and monitor ranking velocity.',
      secondaryKeywords:
        'keyword research methodology, topic cluster strategy, content velocity, on-page SEO checklist',
      articleType: 'How-To Step-by-Step',
      articleSize: 'Standard (1,800 - 2,500 words)',
      tone: 'Informative & Practical',
      pointOfView: 'Second person (You, your)',
      detailsToInclude:
        'Include recommended free tools (Google Search Console, Keyword Planner), typical timeline to see organic traffic growth (90-120 days), and common keyword cannibalization mistakes to avoid.',
      hookType: 'Statistical or Fact',
      customHookText:
        '90.63% of all content gets zero traffic from Google according to Ahrefs—not because the writing is bad, but because it was produced without search intent alignment.',
      hasYouTubeVideo: true,
      youtubeTopicQuery: 'How to build an SEO content strategy step by step tutorial',
      youtubeVideoCount: 1,
      hasTables: true,
      hasFAQ: true,
      hasLists: true,
    },
  },
  {
    id: 'preset-local-service',
    name: 'Local Business Spotlight',
    description:
      'Localized prompt optimized for local search intent, service pricing, booking tips, FAQs, and video tours.',
    createdAt: Date.now(),
    config: {
      ...DEFAULT_CONFIG,
      inputMode: 'keyword',
      keyword: 'Best Specialty Coffee Shops in Austin Texas',
      useCustomTitle: true,
      customTitle: 'Top 10 Specialty Coffee Shops in Austin: Local Picks',
      description:
        'Neighborhood-by-neighborhood guide to Austin’s third-wave coffee scene, highlighting single-origin pour-overs, dog-friendly outdoor spaces, high-speed Wi-Fi spots for remote work, and house-made pastries.',
      secondaryKeywords:
        'Austin coffee roasters, South Congress coffee shops, remote work cafes Austin, Austin cold brew',
      articleType: 'Local Service & Business Spotlight',
      articleSize: 'Standard (1,800 - 2,500 words)',
      tone: 'Conversational & Engaging',
      targetCountry: 'United States',
      detailsToInclude:
        'Mention neighborhood parking ease, oat milk surcharges, typical espresso price ($3.75-$5.00), and late-night opening hours for student-friendly spots.',
      hookType: 'Personal or Emotional',
      customHookText:
        "In a city where 100-degree summer afternoons demand the world's best nitro cold brew, Austin’s coffee roasters don't just brew caffeine—they craft community sanctuaries.",
      hasYouTubeVideo: true,
      youtubeTopicQuery: 'Austin Texas coffee shop tour best roasters',
      youtubeVideoCount: 2,
      hasTables: true,
      hasFAQ: true,
      hasImages: true,
    },
  },
];
