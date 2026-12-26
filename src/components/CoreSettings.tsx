import React from 'react';
import { Plus } from 'lucide-react';
import type { BlogPostConfig } from '../types';

interface CoreSettingsProps {
  config: BlogPostConfig;
  onChange: (updates: Partial<BlogPostConfig>) => void;
}

const LANGUAGES = [
  'English (US)',
  'English (UK)',
  'English (Australia)',
  'English (Canada)',
  'Spanish',
  'French',
  'German',
  'Italian',
  'Portuguese (BR)',
  'Arabic',
  'Japanese',
  'Dutch',
];

const ARTICLE_TYPES = [
  "AUTO matched to Google's top 10",
  'Informative & Comprehensive Guide',
  'How-To Step-by-Step',
  'Listicle & Round-up',
  'Comparison & Review',
  'Travel Guide / Local Itinerary',
  'Local Service & Business Spotlight',
  'News & Trend Analysis',
];

const ARTICLE_SIZES = [
  "AUTO matched to Google's top 10",
  'Small (~1,200 - 1,800 words)',
  'Standard (1,800 - 2,500 words)',
  'In-depth (2,500 - 3,500 words)',
  'Ultimate Pillar Guide (3,500+ words)',
  'Custom',
];

const TONES = [
  'Friendly',
  'Informative & Practical',
  'Authoritative & Expert',
  'Conversational & Engaging',
  'Professional & Formal',
  'Casual & Witty',
  'Persuasive / Sales',
  'Academic / Scholarly',
  'Custom',
];

const POINTS_OF_VIEW = [
  'None',
  'First person singular (I, me, my)',
  'First person plural (We, us, our)',
  'Second person (You, your)',
  'Third person (They, users, readers)',
];

const COUNTRIES = [
  'United States',
  'United Kingdom',
  'Canada',
  'Australia',
  'France',
  'Germany',
  'Italy',
  'Japan',
  'Spain',
  'Brazil',
  'Morocco',
  'Worldwide / Global',
];

const AI_MODELS = [
  'Claude 3.7 Sonnet',
  'Claude 3.5 Sonnet',
  'Claude 3 Opus',
  'Claude 3.5 Haiku',
  'Universal Claude Prompt',
];

const READABILITY_LEVELS = [
  'None',
  'Grade 7-8 (Simple & Punchy)',
  '9th-10th Grade (General Audience)',
  'High School (Standard)',
  'College / Industry Expert',
];

const CONTENT_CLEANING_OPTIONS = [
  'No AI Words Removal',
  'Aggressive (Remove AI Clichés)',
  'Humanized Natural Flow',
];

const selectClass =
  'w-full min-h-[42px] bg-white border border-[#b6cde3] text-[#0b1220] text-sm rounded-xl px-3.5 py-2 focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-[#2563eb] cursor-pointer transition-colors';

const inputClass =
  'w-full min-h-[42px] bg-white border border-[#b6cde3] text-[#0b1220] placeholder:text-[#64748b] text-sm rounded-xl px-3.5 py-2 focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-[#2563eb] transition-colors';

export const CoreSettings: React.FC<CoreSettingsProps> = ({ config, onChange }) => {
  const detailsLength = config.detailsToInclude?.length || 0;

  return (
    <section
      aria-labelledby="core-settings-heading"
      className="w-full bg-white rounded-2xl p-5 sm:p-7 border border-[#d5e3f1] mb-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 pb-4 border-b border-[#eaf3fb]">
        <h2 id="core-settings-heading" className="text-xl font-bold text-[#0b1220] tracking-tight">
          Core Settings
        </h2>
        <span className="text-xs text-[#64748b]">
          Language, format, tone, and search-intent rules
        </span>
      </div>

      {/* Row 1: Language, Article Type, Article Size */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-5 pb-6">
        <div>
          <label htmlFor="setting-language" className="block text-sm font-medium text-[#0b1220] mb-1.5">
            Language
          </label>
          <select
            id="setting-language"
            value={config.language}
            onChange={(e) => onChange({ language: e.target.value })}
            className={selectClass}
          >
            {LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="setting-article-type" className="block text-sm font-medium text-[#0b1220] mb-1.5">
            Article type
          </label>
          <select
            id="setting-article-type"
            value={config.articleType}
            onChange={(e) => onChange({ articleType: e.target.value })}
            className={selectClass}
          >
            {ARTICLE_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="setting-article-size" className="block text-sm font-medium text-[#0b1220] mb-1.5">
            Article size
          </label>
          <select
            id="setting-article-size"
            value={config.articleSize}
            onChange={(e) => onChange({ articleSize: e.target.value })}
            className={selectClass}
          >
            {ARTICLE_SIZES.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
          {config.articleSize === 'Custom' && (
            <input
              id="setting-custom-word-count"
              type="text"
              aria-label="Custom word count"
              value={config.customWordCount}
              onChange={(e) => onChange({ customWordCount: e.target.value })}
              placeholder="e.g. 2,200"
              className={`${inputClass} mt-2`}
            />
          )}
        </div>
      </div>

      {/* Row 2: Search Strategy Toggles (flat hairline, no card soup) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-5 border-t border-[#eaf3fb]">
        <div className="flex items-start justify-between gap-4 p-4 rounded-xl bg-[#f4f8fc] border border-[#d5e3f1]">
          <div>
            <div className="text-sm font-semibold text-[#0b1220]">SERP depth matching</div>
            <p className="text-xs text-[#475569] mt-1 leading-relaxed">
              Instructs Claude to match the depth, subtopics, and structure of top-ranking pages for your keyword.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={config.contentScoreEnabled}
            aria-label="Toggle SERP depth matching"
            onClick={() => onChange({ contentScoreEnabled: !config.contentScoreEnabled })}
            className={`w-11 h-6 shrink-0 flex items-center rounded-full p-1 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2 ${
              config.contentScoreEnabled ? 'bg-[#2563eb]' : 'bg-[#b6cde3]'
            }`}
          >
            <span
              className={`bg-white w-4 h-4 rounded-full transition-transform ${
                config.contentScoreEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="flex items-start justify-between gap-4 p-4 rounded-xl bg-[#f4f8fc] border border-[#d5e3f1]">
          <div>
            <div className="text-sm font-semibold text-[#0b1220]">Search intent &amp; AI answers</div>
            <p className="text-xs text-[#475569] mt-1 leading-relaxed">
              Targets the direct questions people ask so the article qualifies for Google AI Overviews and People Also Ask.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={config.searchDataEnabled}
            aria-label="Toggle search intent alignment"
            onClick={() => onChange({ searchDataEnabled: !config.searchDataEnabled })}
            className={`w-11 h-6 shrink-0 flex items-center rounded-full p-1 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2 ${
              config.searchDataEnabled ? 'bg-[#2563eb]' : 'bg-[#b6cde3]'
            }`}
          >
            <span
              className={`bg-white w-4 h-4 rounded-full transition-transform ${
                config.searchDataEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Row 3: Voice & AI Settings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 py-6 border-t border-[#eaf3fb]">
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-[#0b1220]">Content settings</h3>

          <div>
            <label htmlFor="setting-tone" className="block text-sm font-medium text-[#0b1220] mb-1.5">
              Tone of voice
            </label>
            <select
              id="setting-tone"
              value={config.tone}
              onChange={(e) => onChange({ tone: e.target.value })}
              className={selectClass}
            >
              {TONES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            {config.tone === 'Custom' && (
              <input
                id="setting-custom-tone"
                type="text"
                aria-label="Custom tone description"
                value={config.customTone}
                onChange={(e) => onChange({ customTone: e.target.value })}
                placeholder="e.g. Direct, warm, deeply practical"
                className={`${inputClass} mt-2`}
              />
            )}
          </div>

          <div>
            <label htmlFor="setting-pov" className="block text-sm font-medium text-[#0b1220] mb-1.5">
              Point of view
            </label>
            <select
              id="setting-pov"
              value={config.pointOfView}
              onChange={(e) => onChange({ pointOfView: e.target.value })}
              className={selectClass}
            >
              {POINTS_OF_VIEW.map((pov) => (
                <option key={pov} value={pov}>
                  {pov}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="setting-country" className="block text-sm font-medium text-[#0b1220] mb-1.5">
              Target country
            </label>
            <select
              id="setting-country"
              value={config.targetCountry}
              onChange={(e) => onChange({ targetCountry: e.target.value })}
              className={selectClass}
            >
              {COUNTRIES.map((country) => (
                <option key={country} value={country}>
                  {country}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-[#0b1220]">Writing settings</h3>

          <div>
            <label htmlFor="setting-model" className="block text-sm font-medium text-[#0b1220] mb-1.5">
              Target Claude model
            </label>
            <select
              id="setting-model"
              value={config.targetModel}
              onChange={(e) => onChange({ targetModel: e.target.value })}
              className={selectClass}
            >
              {AI_MODELS.map((model) => (
                <option key={model} value={model}>
                  {model}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="setting-readability" className="block text-sm font-medium text-[#0b1220] mb-1.5">
              Reading level
            </label>
            <select
              id="setting-readability"
              value={config.textReadability}
              onChange={(e) => onChange({ textReadability: e.target.value })}
              className={selectClass}
            >
              {READABILITY_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="setting-cleaning" className="block text-sm font-medium text-[#0b1220] mb-1.5">
              AI cliché removal
            </label>
            <select
              id="setting-cleaning"
              value={config.aiContentCleaning}
              onChange={(e) => onChange({ aiContentCleaning: e.target.value })}
              className={selectClass}
            >
              {CONTENT_CLEANING_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Row 4: Brand Voice */}
      <div className="py-5 border-t border-[#eaf3fb]">
        <label htmlFor="setting-brand-voice" className="block text-sm font-semibold text-[#0b1220] mb-1">
          Brand voice notes
        </label>
        <p className="text-xs text-[#64748b] mb-2">
          Optional style guide to keep every article consistent with your publication.
        </p>
        <input
          id="setting-brand-voice"
          type="text"
          value={config.brandVoice}
          onChange={(e) => onChange({ brandVoice: e.target.value })}
          placeholder="e.g. Clear editorial voice, short sentences, practical numbers, zero fluff"
          className={inputClass}
        />
      </div>

      {/* Row 5: Details to Include */}
      <div className="pt-5 border-t border-[#eaf3fb]">
        <div className="flex items-center justify-between mb-1">
          <label htmlFor="setting-details" className="text-sm font-semibold text-[#0b1220]">
            Required facts &amp; details to include
          </label>
          <span className="text-xs font-mono tabular-nums text-[#64748b]">{detailsLength}/1,000</span>
        </div>
        <p className="text-xs text-[#64748b] mb-2.5">
          Add exact addresses, prices, hours, rules, or insider tips that must appear in the post.
        </p>

        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <button
            type="button"
            onClick={() => {
              const addition = 'Include street addresses, opening hours, and nearest transit stops.';
              onChange({
                detailsToInclude: config.detailsToInclude
                  ? `${config.detailsToInclude}\n${addition}`
                  : addition,
              });
            }}
            className="inline-flex items-center gap-1 text-xs font-medium bg-[#eaf3fb] hover:bg-[#e0f2fe] text-[#0b1220] px-3 py-1.5 rounded-lg border border-[#d5e3f1] transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#2563eb]" /> Hours &amp; addresses
          </button>
          <button
            type="button"
            onClick={() => {
              const addition = 'Include verified pricing breakdown and discount or pass options.';
              onChange({
                detailsToInclude: config.detailsToInclude
                  ? `${config.detailsToInclude}\n${addition}`
                  : addition,
              });
            }}
            className="inline-flex items-center gap-1 text-xs font-medium bg-[#eaf3fb] hover:bg-[#e0f2fe] text-[#0b1220] px-3 py-1.5 rounded-lg border border-[#d5e3f1] transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#2563eb]" /> Pricing &amp; fees
          </button>
          <button
            type="button"
            onClick={() => {
              const addition = 'Highlight insider local tips and common mistakes to avoid.';
              onChange({
                detailsToInclude: config.detailsToInclude
                  ? `${config.detailsToInclude}\n${addition}`
                  : addition,
              });
            }}
            className="inline-flex items-center gap-1 text-xs font-medium bg-[#eaf3fb] hover:bg-[#e0f2fe] text-[#0b1220] px-3 py-1.5 rounded-lg border border-[#d5e3f1] transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#2563eb]" /> Insider tips
          </button>
        </div>

        <textarea
          id="setting-details"
          rows={3}
          maxLength={1000}
          value={config.detailsToInclude}
          onChange={(e) => onChange({ detailsToInclude: e.target.value })}
          placeholder="e.g. phone numbers, addresses, ticket prices, deadlines, discount codes..."
          className="w-full min-h-[88px] bg-white border border-[#b6cde3] text-[#0b1220] placeholder:text-[#64748b] text-sm rounded-xl p-3.5 focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-[#2563eb] resize-y transition-colors"
        />
      </div>
    </section>
  );
};
