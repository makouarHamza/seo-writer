import React from 'react';

interface HeaderProps {
  activeSection: 'builder' | 'prompt';
  onGoBuilder: () => void;
  onOpenPromptEditor: () => void;
  onOpenAccount: () => void;
  onOpenHelp: () => void;
  onGeneratePrompt: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeSection,
  onGoBuilder,
  onOpenPromptEditor,
  onOpenAccount,
  onOpenHelp,
  onGeneratePrompt,
}) => {
  return (
    <header className="w-full bg-white border-b border-[#d5e3f1] sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4 md:gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <a
          href="#builder"
          onClick={(e) => {
            e.preventDefault();
            onGoBuilder();
          }}
          className="text-lg sm:text-xl font-bold tracking-tight text-[#0b1220] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2 rounded-sm"
          style={{ fontFamily: '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif' }}
        >
          Seo Writer
        </a>

        {/* Zone 2: Clean single-line text nav links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#475569]"
        >
          <button
            type="button"
            onClick={onGoBuilder}
            className={`py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2 rounded-xs ${
              activeSection === 'builder'
                ? 'text-[#0b1220] border-[#2563eb]'
                : 'border-transparent hover:text-[#0b1220]'
            }`}
          >
            Builder
          </button>
          <button
            type="button"
            onClick={onOpenPromptEditor}
            className={`py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2 rounded-xs ${
              activeSection === 'prompt'
                ? 'text-[#0b1220] border-[#2563eb]'
                : 'border-transparent hover:text-[#0b1220]'
            }`}
          >
            Default Prompt
          </button>
          <button
            type="button"
            onClick={onOpenAccount}
            className="py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors border-b-2 border-transparent hover:text-[#0b1220] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2 rounded-xs"
          >
            Account
          </button>
          <button
            type="button"
            onClick={onOpenHelp}
            className="py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors border-b-2 border-transparent hover:text-[#0b1220] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2 rounded-xs"
          >
            Help
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenPromptEditor}
            className="md:hidden px-2.5 py-2 text-xs font-semibold text-[#0b1220] bg-[#eaf3fb] border border-[#d5e3f1] rounded-lg whitespace-nowrap shrink-0 cursor-pointer hover:bg-[#e0f2fe] transition-colors min-h-[36px]"
          >
            Prompt
          </button>
          <button
            type="button"
            onClick={onOpenAccount}
            className="md:hidden px-2.5 py-2 text-xs font-semibold text-[#0b1220] bg-white border border-[#d5e3f1] rounded-lg whitespace-nowrap shrink-0 cursor-pointer hover:bg-[#f4f8fc] transition-colors min-h-[36px]"
          >
            Account
          </button>
          <button
            type="button"
            onClick={onGeneratePrompt}
            className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#2563eb] hover:bg-[#1d4ed8] active:scale-[0.99] rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2 min-h-[36px] sm:min-h-[40px]"
          >
            <span className="sm:hidden">Generate</span>
            <span className="hidden sm:inline">Generate Prompt</span>
          </button>
        </div>
      </div>
    </header>
  );
};
