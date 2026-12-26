import React from 'react';
import type { BlogPostConfig } from '../types';

interface StructureSettingsProps {
  config: BlogPostConfig;
  onChange: (updates: Partial<BlogPostConfig>) => void;
}

const HOOK_PRESETS: Array<{
  type: BlogPostConfig['hookType'];
  label: string;
  sampleText: string;
}> = [
  {
    type: 'Question',
    label: 'Question',
    sampleText:
      'Ever wondered why the most popular stops in town often feel like an overcrowded tourist trap?',
  },
  {
    type: 'Statistical or Fact',
    label: 'Statistical or Fact',
    sampleText:
      'Over 82% of travelers admit they spend more than half their trip budget on overpriced stops they could have skipped.',
  },
  {
    type: 'Quotation',
    label: 'Quotation',
    sampleText:
      'As Anthony Bourdain once wrote: "Travel is about the gorgeous feeling of teetering in the unknown."',
  },
  {
    type: 'Anecdotal or Story',
    label: 'Anecdotal or Story',
    sampleText:
      'On my first morning navigating the quiet stone alleys before sunrise, the smell of dark roast and warm bread stopped me in my tracks.',
  },
  {
    type: 'Personal or Emotional',
    label: 'Personal or Emotional',
    sampleText:
      'There is a quiet moment when you first arrive where the pace of everyday life completely fades away.',
  },
];

const STRUCTURE_FIELDS: Array<{ key: keyof Pick<
  BlogPostConfig,
  | 'hasConclusion'
  | 'hasTables'
  | 'hasH3'
  | 'hasLists'
  | 'hasItalics'
  | 'hasQuotes'
  | 'hasKeyTakeaways'
  | 'hasFAQ'
  | 'hasBold'
>; label: string; id: string }> = [
  { key: 'hasKeyTakeaways', label: 'Key takeaways', id: 'struct-takeaways' },
  { key: 'hasH3', label: 'H3 subheadings', id: 'struct-h3' },
  { key: 'hasTables', label: 'Comparison tables', id: 'struct-tables' },
  { key: 'hasLists', label: 'Lists', id: 'struct-lists' },
  { key: 'hasFAQ', label: 'FAQ section', id: 'struct-faq' },
  { key: 'hasConclusion', label: 'Conclusion', id: 'struct-conclusion' },
  { key: 'hasItalics', label: 'Italics', id: 'struct-italics' },
  { key: 'hasBold', label: 'Bold emphasis', id: 'struct-bold' },
  { key: 'hasQuotes', label: 'Blockquotes', id: 'struct-quotes' },
];

export const StructureSettings: React.FC<StructureSettingsProps> = ({ config, onChange }) => {
  const hookLength = config.customHookText?.length || 0;

  return (
    <section
      aria-labelledby="structure-settings-heading"
      className="w-full bg-white rounded-2xl p-5 sm:p-7 border border-[#d5e3f1] mb-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 pb-4 border-b border-[#eaf3fb]">
        <h2 id="structure-settings-heading" className="text-xl font-bold text-[#0b1220] tracking-tight">
          Structure &amp; Hook
        </h2>
        <span className="text-xs text-[#64748b]">
          Controls opening angle, headings, formatting, and FAQ
        </span>
      </div>

      {/* Introductory Hook Brief */}
      <div className="py-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-2.5">
          <div className="flex items-center gap-3">
            <label htmlFor="structure-hook-text" className="text-sm font-semibold text-[#0b1220]">
              Opening hook brief
            </label>
            <span className="text-xs font-mono tabular-nums text-[#64748b]">{hookLength}/500</span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {HOOK_PRESETS.map((preset) => {
              const isSelected = config.hookType === preset.type;
              return (
                <button
                  key={preset.type}
                  type="button"
                  onClick={() =>
                    onChange({
                      hookType: preset.type,
                      customHookText: preset.sampleText,
                    })
                  }
                  className={`text-xs font-medium px-3 py-1.5 rounded-lg border transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb] ${
                    isSelected
                      ? 'bg-[#2563eb] text-white border-[#2563eb]'
                      : 'bg-white text-[#0b1220] border-[#d5e3f1] hover:bg-[#eaf3fb] hover:border-[#2563eb]/60'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        <textarea
          id="structure-hook-text"
          rows={2}
          maxLength={500}
          value={config.customHookText}
          onChange={(e) => onChange({ customHookText: e.target.value })}
          placeholder="Describe the opening sentence angle or choose a hook preset above..."
          className="w-full min-h-[76px] bg-white border border-[#b6cde3] text-[#0b1220] placeholder:text-[#64748b] text-sm rounded-xl p-3.5 focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-[#2563eb] resize-y transition-colors"
        />
      </div>

      {/* Structure Selects */}
      <div className="pt-5 border-t border-[#eaf3fb] grid grid-cols-2 sm:grid-cols-3 gap-4">
        {STRUCTURE_FIELDS.map(({ key, label, id }) => (
          <div key={key}>
            <label htmlFor={id} className="block text-sm font-medium text-[#0b1220] mb-1.5">
              {label}
            </label>
            <select
              id={id}
              value={config[key] ? 'Yes' : 'No'}
              onChange={(e) => onChange({ [key]: e.target.value === 'Yes' })}
              className="w-full min-h-[42px] bg-white border border-[#b6cde3] text-[#0b1220] text-sm rounded-xl px-3.5 py-2 focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-[#2563eb] cursor-pointer transition-colors"
            >
              <option value="Yes">Include</option>
              <option value="No">Exclude</option>
            </select>
          </div>
        ))}
      </div>
    </section>
  );
};
