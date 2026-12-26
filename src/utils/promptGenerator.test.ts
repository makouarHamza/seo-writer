import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_CONFIG,
  DEFAULT_PROMPT_TEMPLATE,
  generateClaudePrompt,
  estimatePromptMetrics,
  slugifyKeyword,
} from './promptGenerator';

test('generates prompt with default template containing SEO rules, keywords, and YouTube embed logic', () => {
  const prompt = generateClaudePrompt(DEFAULT_CONFIG);

  assert.ok(prompt.includes('You are an expert SEO content writer'));
  assert.ok(prompt.includes('- Main keyword: Best Things to Do in Tokyo Japan'));
  assert.ok(prompt.includes('- Language: English (US)'));
  assert.ok(prompt.includes('- Target country/audience: United States'));
  assert.ok(prompt.includes('Related YouTube video section:'));
  assert.ok(
    prompt.includes(
      '<iframe width="560" height="315" src="https://www.youtube.com/embed/VIDEO_ID" title="VIDEO TITLE" frameborder="0" allowfullscreen></iframe>'
    )
  );
  assert.ok(prompt.includes('[Insert YouTube video: suggested search'));
  assert.ok(prompt.includes('## RESEARCH RULES'));
  assert.ok(prompt.includes('## SEO RULES'));
  assert.ok(prompt.includes('## REQUIRED STRUCTURE'));
  assert.ok(prompt.includes('Key Takeaways'));
  assert.ok(prompt.includes('FAQ: 5-6 questions'));
  assert.ok(prompt.includes('## OUTPUT FORMAT'));
});

test('omits YouTube video section when hasYouTubeVideo is false', () => {
  const prompt = generateClaudePrompt({
    ...DEFAULT_CONFIG,
    hasYouTubeVideo: false,
  });

  assert.ok(!prompt.includes('Related YouTube video section:'));
  assert.ok(!prompt.includes('<iframe width="560" height="315"'));
});

test('compiles custom default prompt template with dynamic placeholders without duplicating YouTube section', () => {
  const custom = `Write an editorial piece about {{main_keyword}} in {{language}} for {{target_country}}.
Focus brief: {{description}}
Extra keywords: {{secondary_keywords}}
{{youtube_section}}`;

  const prompt = generateClaudePrompt(
    {
      ...DEFAULT_CONFIG,
      keyword: 'Espresso Guide Rome',
      secondaryKeywords: 'Roman espresso, coffee bars',
      description: 'Short specialty coffee guide.',
    },
    custom
  );

  assert.ok(prompt.includes('Write an editorial piece about Espresso Guide Rome in English (US) for United States.'));
  assert.ok(prompt.includes('Focus brief: Short specialty coffee guide.'));
  assert.ok(prompt.includes('Extra keywords: Roman espresso, coffee bars'));
  assert.ok(prompt.includes('Related YouTube video section:'));
});

test('collapses empty optional lines cleanly in default template', () => {
  const prompt = generateClaudePrompt(
    {
      ...DEFAULT_CONFIG,
      useCustomTitle: false,
      secondaryKeywords: '',
      brandVoice: '',
      detailsToInclude: '',
      pointOfView: 'None',
    },
    DEFAULT_PROMPT_TEMPLATE
  );

  assert.ok(!prompt.includes('{{'));
  assert.ok(!prompt.includes('\n\n\n'));
  assert.ok(!prompt.includes('Preferred Article Title:'));
  assert.ok(!prompt.includes('Secondary / Semantic keywords'));
});

test('includes custom details and custom title when specified', () => {
  const prompt = generateClaudePrompt({
    ...DEFAULT_CONFIG,
    keyword: 'Rome Cafes',
    useCustomTitle: true,
    customTitle: 'The Definitive Rome Espresso & Cafe Guide 2026',
    detailsToInclude: 'Must cite Sant Eustachio, bar counter price is €1.30 vs table service €4.00',
  });

  assert.ok(prompt.includes('- Main keyword: Rome Cafes'));
  assert.ok(prompt.includes('- Preferred Article Title: The Definitive Rome Espresso & Cafe Guide 2026'));
  assert.ok(prompt.includes('Must cite Sant Eustachio, bar counter price is €1.30'));
});

test('estimates prompt metrics and creates clean URL slugs', () => {
  const sample = 'Hello world! This is a test prompt.';
  const metrics = estimatePromptMetrics(sample);
  assert.equal(metrics.words, 7);
  assert.ok(metrics.characters > 20);
  assert.ok(metrics.estimatedTokens > 0);
  assert.equal(slugifyKeyword('Best Cafés in Rome 2026!'), 'best-caf-s-in-rome-2026');
  assert.equal(slugifyKeyword('   '), 'seo-prompt');
});
