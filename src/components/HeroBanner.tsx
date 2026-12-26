import React from 'react';
import { ArrowRight, X, RotateCcw, Bookmark, AlertCircle } from 'lucide-react';
import type { BlogPostConfig, SavedTemplate } from '../types';

interface HeroBannerProps {
  config: BlogPostConfig;
  onChange: (updates: Partial<BlogPostConfig>) => void;
  onRun: () => void;
  onSaveTemplateClick: () => void;
  savedTemplates: SavedTemplate[];
  onSelectTemplate: (t: SavedTemplate) => void;
  onDeleteTemplate: (id: string, e: React.MouseEvent) => void;
  onResetToDefault: () => void;
  validationError?: string | null;
}

const KEYWORD_MAX = 120;
const DESCRIPTION_MAX = 50000;
const TITLE_MAX = 80;

export const HeroBanner: React.FC<HeroBannerProps> = ({
  config,
  onChange,
  onRun,
  onSaveTemplateClick,
  savedTemplates,
  onSelectTemplate,
  onDeleteTemplate,
  onResetToDefault,
  validationError,
}) => {
  const descriptionLength = config.description.length;
  const keywordLength = config.keyword.length;
  const titleLength = config.customTitle.length;
  const isTitleOverSeo = config.useCustomTitle && titleLength > 60;

  return (
    <section aria-label="Article brief" className="w-full mb-6">
      {/* Main Brief Card */}
      <div className="bg-white border border-[#d5e3f1] rounded-2xl p-5 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-[#eaf3fb]">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0b1220]">
              Article Brief
            </h1>
            <p className="text-sm text-[#475569] mt-1">
              Enter your target keyword, semantic variations, and full article notes in one place.
            </p>
          </div>
          <button
            type="button"
            onClick={onRun}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-[#2563eb] hover:bg-[#1d4ed8] active:scale-[0.99] text-white font-semibold rounded-xl transition-all text-sm cursor-pointer shrink-0 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2"
          >
            <span>Generate Prompt</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {validationError && (
          <div
            role="alert"
            className="mt-5 flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800"
          >
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        <div className="mt-5 space-y-5">
          {/* Row 1: Main Keyword + Secondary Keywords */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="brief-main-keyword" className="text-sm font-semibold text-[#0b1220]">
                  Main keyword <span className="text-red-600" aria-hidden="true">*</span>
                </label>
                <span className="text-xs font-mono tabular-nums text-[#64748b]">
                  {keywordLength}/{KEYWORD_MAX}
                </span>
              </div>
              <div className="relative">
                <input
                  id="brief-main-keyword"
                  type="text"
                  required
                  maxLength={KEYWORD_MAX}
                  value={config.keyword}
                  onChange={(e) => onChange({ keyword: e.target.value })}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      onRun();
                    }
                  }}
                  placeholder="e.g. Best Things to Do in Tokyo Japan"
                  className="w-full min-h-[44px] bg-white border border-[#b6cde3] text-[#0b1220] placeholder:text-[#64748b] text-sm font-medium pl-3.5 pr-12 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-[#2563eb] transition-colors"
                />
                {config.keyword && (
                  <button
                    type="button"
                    onClick={() => onChange({ keyword: '' })}
                    aria-label="Clear main keyword"
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-white text-[#64748b] hover:text-[#0b1220] rounded-lg cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="brief-secondary-keywords"
                className="block text-sm font-semibold text-[#0b1220] mb-1.5"
              >
                Secondary keywords
              </label>
              <div className="relative">
                <input
                  id="brief-secondary-keywords"
                  type="text"
                  value={config.secondaryKeywords}
                  onChange={(e) => onChange({ secondaryKeywords: e.target.value })}
                  placeholder="Comma-separated terms, e.g. travel itinerary, food guide, budget tips"
                  className="w-full min-h-[44px] bg-white border border-[#b6cde3] text-[#0b1220] placeholder:text-[#64748b] text-sm pl-3.5 pr-12 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-[#2563eb] transition-colors"
                />
                {config.secondaryKeywords && (
                  <button
                    type="button"
                    onClick={() => onChange({ secondaryKeywords: '' })}
                    aria-label="Clear secondary keywords"
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-white text-[#64748b] hover:text-[#0b1220] rounded-lg cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Optional Custom Title */}
          <div className="pt-1">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <label className="inline-flex items-center gap-2 text-sm font-medium text-[#0b1220] cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.useCustomTitle}
                  onChange={(e) => onChange({ useCustomTitle: e.target.checked })}
                  className="w-4 h-4 accent-[#2563eb] rounded cursor-pointer"
                />
                <span>Specify my own H1 title</span>
              </label>
              {config.useCustomTitle ? (
                <span
                  className={`text-xs font-mono tabular-nums ${
                    isTitleOverSeo ? 'text-amber-700 font-semibold' : 'text-[#64748b]'
                  }`}
                >
                  {titleLength}/60 SEO target
                </span>
              ) : (
                <span className="text-xs text-[#64748b]">
                  Otherwise the prompt asks Claude to write an SEO title from your main keyword.
                </span>
              )}
            </div>

            {config.useCustomTitle && (
              <div className="mt-2 animate-fadeIn">
                <input
                  id="brief-custom-title"
                  type="text"
                  maxLength={TITLE_MAX}
                  value={config.customTitle}
                  onChange={(e) => onChange({ customTitle: e.target.value })}
                  aria-label="Custom article title"
                  placeholder="e.g. 15 Best Things to Do in Tokyo: Local Guide (2026)"
                  className="w-full min-h-[42px] bg-[#f4f8fc] border border-[#b6cde3] text-[#0b1220] placeholder:text-[#64748b] text-sm px-3.5 py-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:bg-white transition-colors"
                />
                {isTitleOverSeo && (
                  <p className="text-xs text-amber-700 mt-1">
                    Titles over 60 characters may be truncated in Google search results.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Full Article Description (50,000 chars) */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="brief-description" className="text-sm font-semibold text-[#0b1220]">
                Article description &amp; source brief
              </label>
              <span className="text-xs font-mono tabular-nums text-[#64748b]">
                {descriptionLength.toLocaleString()}/{DESCRIPTION_MAX.toLocaleString()}
              </span>
            </div>
            <textarea
              id="brief-description"
              value={config.description}
              maxLength={DESCRIPTION_MAX}
              rows={5}
              onChange={(e) => onChange({ description: e.target.value })}
              placeholder="Describe the topic, target audience, angle, outline notes, research excerpts, or full source material (up to 50,000 characters)..."
              className="w-full min-h-[128px] max-h-[420px] bg-white border border-[#b6cde3] text-[#0b1220] placeholder:text-[#64748b] text-sm leading-relaxed px-3.5 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-[#2563eb] transition-colors resize-y"
            />
            <div className="flex items-center justify-between mt-1.5 text-xs text-[#64748b]">
              <span>Supports long briefs, pasted outlines, and research transcripts up to 50,000 characters.</span>
              {config.description && (
                <button
                  type="button"
                  onClick={() => onChange({ description: '' })}
                  className="text-[#475569] hover:text-[#0b1220] font-medium cursor-pointer shrink-0 ml-3"
                >
                  Clear brief
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Saved Templates Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-3 px-1 text-xs text-[#475569]">
        <div className="flex items-center gap-2 flex-wrap">
          <Bookmark className="w-3.5 h-3.5 text-[#2563eb] shrink-0" />
          <span className="font-semibold text-[#0b1220]">Saved templates:</span>
          {savedTemplates.length === 0 ? (
            <span className="text-[#64748b]">None saved yet.</span>
          ) : (
            <div className="flex items-center gap-2 flex-wrap">
              {savedTemplates.map((template) => (
                <span
                  key={template.id}
                  className="inline-flex items-center gap-1 pl-2.5 pr-1 py-1 rounded-lg bg-[#eaf3fb] text-[#0b1220] text-xs font-medium border border-[#d5e3f1]"
                >
                  <button
                    type="button"
                    onClick={() => onSelectTemplate(template)}
                    className="cursor-pointer hover:text-[#2563eb] transition-colors whitespace-nowrap"
                    title={`Load template: ${template.name}`}
                  >
                    {template.name}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => onDeleteTemplate(template.id, e)}
                    className="text-[#64748b] hover:text-red-600 p-0.5 rounded cursor-pointer"
                    aria-label={`Delete template ${template.name}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-4 shrink-0 self-end sm:self-auto">
          <button
            type="button"
            onClick={onResetToDefault}
            className="text-[#475569] hover:text-[#0b1220] inline-flex items-center gap-1.5 font-medium cursor-pointer transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset inputs
          </button>
          <button
            type="button"
            onClick={onSaveTemplateClick}
            className="text-[#2563eb] hover:text-[#1d4ed8] font-semibold cursor-pointer transition-colors whitespace-nowrap"
          >
            Save as template
          </button>
        </div>
      </div>
    </section>
  );
};
