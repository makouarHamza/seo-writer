import React, { useState } from 'react';
import { Copy, Check, ExternalLink, Download, CheckCircle2, X, Eye } from 'lucide-react';
import type { BlogPostConfig } from '../types';
import { estimatePromptMetrics, slugifyKeyword } from '../utils/promptGenerator';

interface PromptResultModalProps {
  isOpen: boolean;
  onClose: () => void;
  promptText: string;
  config: BlogPostConfig;
  usingCustomDefaultPrompt: boolean;
}

export const PromptResultModal: React.FC<PromptResultModalProps> = ({
  isOpen,
  onClose,
  promptText,
  config,
  usingCustomDefaultPrompt,
}) => {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'prompt' | 'checklist' | 'simulation'>('prompt');
  const [simulating, setSimulating] = useState(false);
  const [simulationOutput, setSimulationOutput] = useState<string | null>(null);

  if (!isOpen) return null;

  const metrics = estimatePromptMetrics(promptText);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(promptText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = promptText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleDownload = (format: 'md' | 'txt') => {
    const filename = `seo-writer-${slugifyKeyword(config.keyword)}-prompt.${format}`;
    const blob = new Blob([promptText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const runSimulationDraft = () => {
    setSimulating(true);
    setActiveTab('simulation');

    setTimeout(() => {
      const title =
        config.useCustomTitle && config.customTitle
          ? config.customTitle
          : `The Definitive Guide to ${config.keyword || 'Your Topic'}: Everything You Need to Know`;
      const slug = slugifyKeyword(config.keyword || 'seo-guide');
      const topic = config.keyword || 'the topic';
      const ytQuery = config.youtubeTopicQuery || config.keyword || 'topic guide';

      const simulatedArticle = `# SEO Title: ${title.slice(0, 60)}
# Meta Description: Discover the complete guide to ${topic} with practical tips, verified prices, local insight, and expert advice.
# URL Slug: /${slug}/

---

# ${title}

${config.customHookText || `When planning your approach to ${topic}, skipping practical details leads to wasted time and budget.`} In this complete guide, you'll find verified costs, step-by-step highlights, and realistic tips.

## Key Takeaways
- **Timing:** Plan around off-peak windows for a smoother experience.
- **Budget:** Use realistic pricing benchmarks suited to ${config.targetCountry}.
- **Top Highlight:** Focus on verified experiences that deliver real value.
- **Logistics:** Book high-demand options in advance to lock in fair rates.
- **Insider Tip:** Look beyond headline listings for authentic local picks.

---

## 1. Essential Practical Info
| Option | Typical Hours | Average Cost (${config.targetCountry}) | Tip |
| :--- | :--- | :--- | :--- |
| **Primary Attraction** | 8:30 AM - 6:00 PM | $25 | Book ahead online |
| **Local Transit** | Frequent daily | $10 day pass | Tap contactless card |
| **Casual Dining** | 11:30 AM - 10:00 PM | $15 - $28 | Look for lunch sets |

${
  config.hasYouTubeVideo
    ? `---

## Watch: ${ytQuery}
<iframe width="560" height="315" src="https://www.youtube.com/embed/VIDEO_ID" title="${ytQuery}" frameborder="0" allowfullscreen></iframe>

*(Claude searches and inserts a real verified YouTube video link, title, and channel—or outputs a safe search fallback tag.)*`
    : ''
}

---

## Frequently Asked Questions (FAQ)

### What is the best time to plan?
Shoulder seasons offer the best balance of comfort, availability, and reasonable pricing.

### How much should I budget per day?
Expect moderate daily expenses depending on dining, transit, and ticket choices—mark any uncertain figures with [verify].

---

## Conclusion
${config.keyword || 'This topic'} rewards preparation and clear priorities. Review your logistics, confirm current prices, and use this guide as your working checklist.`;

      setSimulationOutput(simulatedArticle);
      setSimulating(false);
    }, 500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0b1220]/65 flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-fadeIn">
      <div
        className="bg-white w-full max-w-5xl rounded-2xl shadow-2xl border border-[#d5e3f1] overflow-hidden flex flex-col max-h-[92vh]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        {/* Header */}
        <div className="bg-[#0b1220] text-white px-5 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h3 id="modal-title" className="font-bold text-base sm:text-lg truncate">
              Ready Prompt for Claude AI
            </h3>
            <p className="text-xs text-slate-300 mt-0.5 truncate">
              {usingCustomDefaultPrompt ? 'Compiled from your custom default prompt' : 'Compiled from built-in Seo Writer template'}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                copied ? 'bg-emerald-600 text-white' : 'bg-[#2563eb] hover:bg-[#1d4ed8] text-white'
              }`}
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy Prompt'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="text-slate-300 hover:text-white p-1.5 rounded-lg transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Metrics & Tabs */}
        <div className="bg-[#eaf3fb] px-5 sm:px-6 py-2.5 border-b border-[#d5e3f1] flex flex-wrap items-center justify-between gap-3 text-xs text-[#475569]">
          <div className="flex items-center gap-2.5 flex-wrap font-mono tabular-nums">
            <span className="font-sans text-[#0b1220] font-semibold">{config.targetModel}</span>
            <span aria-hidden="true">·</span>
            <span>{metrics.words.toLocaleString()} words</span>
            <span aria-hidden="true">·</span>
            <span>~{metrics.estimatedTokens.toLocaleString()} tokens</span>
            <span aria-hidden="true">·</span>
            <span className="font-sans">
              YouTube: {config.hasYouTubeVideo ? `Included (${config.youtubeVideoCount})` : 'Excluded'}
            </span>
          </div>

          <div className="flex items-center gap-1 bg-white border border-[#d5e3f1] p-1 rounded-lg">
            <button
              type="button"
              onClick={() => setActiveTab('prompt')}
              className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                activeTab === 'prompt' ? 'bg-[#2563eb] text-white' : 'text-[#475569] hover:text-[#0b1220]'
              }`}
            >
              Full Prompt
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('checklist')}
              className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                activeTab === 'checklist' ? 'bg-[#2563eb] text-white' : 'text-[#475569] hover:text-[#0b1220]'
              }`}
            >
              SEO Checklist
            </button>
            <button
              type="button"
              onClick={() => {
                if (!simulationOutput) {
                  runSimulationDraft();
                } else {
                  setActiveTab('simulation');
                }
              }}
              className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors inline-flex items-center gap-1 whitespace-nowrap ${
                activeTab === 'simulation' ? 'bg-[#2563eb] text-white' : 'text-[#475569] hover:text-[#0b1220]'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              Preview Article Draft
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {activeTab === 'prompt' && (
            <pre className="bg-[#0b1220] text-[#f4f8fc] p-5 rounded-xl text-xs sm:text-sm font-mono whitespace-pre-wrap leading-relaxed overflow-x-auto selection:bg-[#2563eb] selection:text-white">
              {promptText}
            </pre>
          )}

          {activeTab === 'checklist' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#eaf3fb] border border-[#d5e3f1]">
                <h4 className="font-semibold text-sm text-[#0b1220] mb-1">
                  Prompt quality verification
                </h4>
                <p className="text-xs text-[#475569]">
                  Confirms the core SEO, accuracy, and formatting directives included in your generated prompt.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {[
                  {
                    title: 'Keywords & placement',
                    body: `Main keyword "${config.keyword || '—'}" mapped to H1, opening 100 words, two H2s, and conclusion.`,
                  },
                  {
                    title: 'YouTube embed & fallback',
                    body: config.hasYouTubeVideo
                      ? `Requests ${config.youtubeVideoCount} real video(s) with iframe syntax and safe fallback tag.`
                      : 'YouTube section excluded by your settings.',
                  },
                  {
                    title: 'Accuracy & verification',
                    body: 'Commands web verification or explicit [verify] markers instead of inventing prices or dates.',
                  },
                  {
                    title: 'Structure & schema',
                    body: `Output format set to ${config.outputFormat} with tables, lists, FAQ, and image alt text controls.`,
                  },
                  {
                    title: 'Writing cleanliness',
                    body: `AI cliché filter set to "${config.aiContentCleaning}" with reading level "${config.textReadability}".`,
                  },
                  {
                    title: 'Opening hook brief',
                    body: `Hook type "${config.hookType}" applied to the opening sentence.`,
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="p-4 rounded-xl border border-[#d5e3f1] bg-white space-y-1.5"
                  >
                    <div className="font-semibold text-sm text-[#0b1220] flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#2563eb] shrink-0" />
                      {item.title}
                    </div>
                    <p className="text-[#475569] leading-relaxed">{item.body}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'simulation' && (
            <div>
              {simulating ? (
                <div className="py-16 text-center">
                  <div className="inline-block w-7 h-7 border-2 border-[#2563eb] border-t-transparent rounded-full animate-spin mb-3" />
                  <p className="text-sm font-semibold text-[#0b1220]">
                    Generating structural draft preview...
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="p-3.5 bg-[#eaf3fb] border border-[#d5e3f1] rounded-xl text-xs text-[#0b1220] flex items-center justify-between gap-3">
                    <span>
                      Structural sample illustrating the article layout Claude produces from this prompt.
                    </span>
                    <button
                      type="button"
                      onClick={runSimulationDraft}
                      className="font-semibold text-[#2563eb] hover:underline cursor-pointer shrink-0"
                    >
                      Refresh preview
                    </button>
                  </div>
                  <pre className="bg-[#f4f8fc] border border-[#d5e3f1] text-[#0b1220] p-5 rounded-xl text-xs font-mono whitespace-pre-wrap leading-relaxed max-h-[460px] overflow-y-auto">
                    {simulationOutput}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-[#f4f8fc] px-5 sm:px-6 py-3.5 border-t border-[#d5e3f1] flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-xs text-[#475569]">
            <span>Export:</span>
            <button
              type="button"
              onClick={() => handleDownload('md')}
              className="text-[#2563eb] hover:text-[#1d4ed8] font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Markdown (.md)
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => handleDownload('txt')}
              className="text-[#2563eb] hover:text-[#1d4ed8] font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Text (.txt)
            </button>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            <a
              href="https://claude.ai/new"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-white text-[#0b1220] border border-[#b6cde3] hover:bg-[#eaf3fb] transition-colors min-h-[40px] whitespace-nowrap"
            >
              <span>Open Claude.ai</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#475569]" />
            </a>

            <button
              type="button"
              onClick={handleCopy}
              className={`inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer min-h-[40px] whitespace-nowrap ${
                copied
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[#2563eb] hover:bg-[#1d4ed8] text-white'
              }`}
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied to Clipboard' : 'Copy for Claude'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
