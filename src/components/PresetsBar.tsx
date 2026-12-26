import React from 'react';
import type { SavedTemplate } from '../types';
import { BUILT_IN_PRESETS } from '../data/presets';

interface PresetsBarProps {
  onSelectPreset: (preset: SavedTemplate) => void;
  activeKeyword: string;
}

export const PresetsBar: React.FC<PresetsBarProps> = ({ onSelectPreset, activeKeyword }) => {
  return (
    <section aria-label="Starter presets" className="w-full mb-5">
      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 mb-2.5">
        <h2 className="text-sm font-semibold text-[#0b1220]">Starter presets</h2>
        <p className="text-xs text-[#64748b]">Select a preset to populate recommended SEO parameters</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {BUILT_IN_PRESETS.map((preset) => {
          const isSelected = activeKeyword === preset.config.keyword;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset)}
              className={`px-4 py-3 rounded-xl text-left border transition-colors cursor-pointer min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2 ${
                isSelected
                  ? 'bg-[#eaf3fb] border-[#2563eb] text-[#0b1220]'
                  : 'bg-white border-[#d5e3f1] hover:border-[#2563eb]/60 hover:bg-[#f4f8fc]'
              }`}
            >
              <div className="font-semibold text-sm text-[#0b1220] truncate">{preset.name}</div>
              <div className="text-xs text-[#475569] truncate mt-0.5">{preset.config.keyword}</div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
