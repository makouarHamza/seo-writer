import React from 'react';
import { X, CheckCircle2 } from 'lucide-react';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#0b1220]/60 flex items-center justify-center p-4 animate-fadeIn">
      <div
        className="bg-white w-full max-w-2xl rounded-2xl shadow-xl border border-[#d5e3f1] overflow-hidden flex flex-col max-h-[90vh]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="help-modal-title"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#d5e3f1] bg-[#f4f8fc]">
          <div>
            <h3 id="help-modal-title" className="font-bold text-[#0b1220] text-lg">
              How Seo Writer Works
            </h3>
            <p className="text-xs text-[#64748b] mt-0.5">
              Quick guide to building and customizing SEO prompts for Claude AI
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#475569] hover:text-[#0b1220] p-1.5 rounded-lg cursor-pointer"
            aria-label="Close help modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 text-sm text-[#475569] leading-relaxed">
          <div>
            <h4 className="font-semibold text-[#0b1220] mb-1.5">
              1. Complete the article brief
            </h4>
            <p>
              Enter your main keyword, optional secondary keywords, preferred H1 title, and a brief or research transcript up to 50,000 characters. Adjust language, country, tone, and structure below.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-[#0b1220] mb-1.5">
              2. Customize your default prompt
            </h4>
            <p>
              Open <strong className="text-[#0b1220]">Default Prompt</strong> in the top bar to edit the master template. Click any placeholder token such as{' '}
              <code className="font-mono text-xs bg-[#eaf3fb] text-[#0b1220] px-1.5 py-0.5 rounded">
                {'{{main_keyword}}'}
              </code>{' '}
              or{' '}
              <code className="font-mono text-xs bg-[#eaf3fb] text-[#0b1220] px-1.5 py-0.5 rounded">
                {'{{youtube_section}}'}
              </code>{' '}
              to insert dynamic values automatically.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-[#0b1220] mb-1.5">
              3. Generate, copy, and paste into Claude
            </h4>
            <p>
              Click <strong className="text-[#0b1220]">Generate Prompt</strong> to inspect the full compiled output, run through the SEO checklist, preview a sample draft, export Markdown or text, or copy straight to Claude.ai.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#eaf3fb] border border-[#d5e3f1]">
            <h5 className="font-semibold text-[#0b1220] text-sm mb-2">Built-in prompt safeguards</h5>
            <ul className="space-y-1.5 text-xs text-[#0b1220]">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#2563eb] shrink-0 mt-0.5" />
                <span>YouTube iframe embeds include a fallback search tag so Claude never invents dead links.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#2563eb] shrink-0 mt-0.5" />
                <span>Uncertain prices, hours, or addresses are flagged with [verify].</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#2563eb] shrink-0 mt-0.5" />
                <span>Login credentials are hashed on the server and editable anytime under Account.</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="px-6 py-4 bg-[#f4f8fc] border-t border-[#d5e3f1] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-sm font-semibold bg-[#2563eb] hover:bg-[#1d4ed8] text-white rounded-xl cursor-pointer min-h-[40px]"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
