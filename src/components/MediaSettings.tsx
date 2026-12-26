import React from 'react';
import { Youtube } from 'lucide-react';
import type { BlogPostConfig } from '../types';

interface MediaSettingsProps {
  config: BlogPostConfig;
  onChange: (updates: Partial<BlogPostConfig>) => void;
}

export const MediaSettings: React.FC<MediaSettingsProps> = ({ config, onChange }) => {
  return (
    <section
      aria-labelledby="media-settings-heading"
      className="w-full bg-white rounded-2xl p-5 sm:p-7 border border-[#d5e3f1] mb-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 pb-4 border-b border-[#eaf3fb]">
        <h2 id="media-settings-heading" className="text-xl font-bold text-[#0b1220] tracking-tight">
          Media, YouTube &amp; Output Format
        </h2>
        <span className="text-xs text-[#64748b]">
          YouTube embed instructions, image alt text, links, and sources
        </span>
      </div>

      {/* YouTube Embed Section */}
      <div className="mt-5 p-4 sm:p-5 rounded-xl bg-[#f4f8fc] border border-[#d5e3f1]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#0b1220] text-white flex items-center justify-center shrink-0">
              <Youtube className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-[#0b1220]">
                Related YouTube video section
              </div>
              <p className="text-xs text-[#475569]">
                Asks Claude to search for real videos and output responsive iframe embed codes.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-end sm:self-auto">
            <span className="text-xs font-medium text-[#475569]">
              {config.hasYouTubeVideo ? 'Included' : 'Excluded'}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={config.hasYouTubeVideo}
              aria-label="Toggle YouTube Video Section"
              onClick={() => onChange({ hasYouTubeVideo: !config.hasYouTubeVideo })}
              className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2 ${
                config.hasYouTubeVideo ? 'bg-[#2563eb]' : 'bg-[#b6cde3]'
              }`}
            >
              <span
                className={`bg-white w-4 h-4 rounded-full transition-transform ${
                  config.hasYouTubeVideo ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {config.hasYouTubeVideo && (
          <div className="mt-4 pt-4 border-t border-[#d5e3f1] space-y-3 animate-fadeIn">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label htmlFor="media-youtube-query" className="block text-sm font-medium text-[#0b1220] mb-1.5">
                  YouTube search focus
                </label>
                <input
                  id="media-youtube-query"
                  type="text"
                  value={config.youtubeTopicQuery}
                  onChange={(e) => onChange({ youtubeTopicQuery: e.target.value })}
                  placeholder={config.keyword || 'e.g. Top things to do in Tokyo 4k travel guide'}
                  className="w-full min-h-[42px] bg-white border border-[#b6cde3] text-[#0b1220] placeholder:text-[#64748b] text-sm rounded-xl px-3.5 py-2 focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-[#2563eb]"
                />
              </div>

              <div>
                <label htmlFor="media-youtube-count" className="block text-sm font-medium text-[#0b1220] mb-1.5">
                  Video count
                </label>
                <select
                  id="media-youtube-count"
                  value={config.youtubeVideoCount}
                  onChange={(e) => onChange({ youtubeVideoCount: Number(e.target.value) })}
                  className="w-full min-h-[42px] bg-white border border-[#b6cde3] text-[#0b1220] text-sm rounded-xl px-3.5 py-2 focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-[#2563eb] cursor-pointer"
                >
                  <option value={1}>1 video</option>
                  <option value={2}>2 videos</option>
                  <option value={3}>3 videos</option>
                </select>
              </div>
            </div>

            <div className="bg-[#0b1220] text-[#f4f8fc] p-3.5 rounded-xl text-xs font-mono overflow-x-auto">
              <div className="text-slate-300 font-sans text-xs mb-1.5">
                Embed format included in prompt (with safe search fallback):
              </div>
              <code>
                &lt;iframe width=&quot;560&quot; height=&quot;315&quot; src=&quot;https://www.youtube.com/embed/VIDEO_ID&quot; title=&quot;VIDEO TITLE&quot; frameborder=&quot;0&quot; allowfullscreen&gt;&lt;/iframe&gt;
              </code>
            </div>
          </div>
        )}
      </div>

      {/* Supporting Options & Output Format */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-5 pt-5 border-t border-[#eaf3fb]">
        <label className="flex items-start gap-3 p-3.5 rounded-xl border border-[#d5e3f1] hover:bg-[#f4f8fc] transition-colors cursor-pointer">
          <input
            type="checkbox"
            checked={config.hasImages}
            onChange={(e) => onChange({ hasImages: e.target.checked })}
            className="w-4 h-4 accent-[#2563eb] mt-0.5 shrink-0 cursor-pointer"
          />
          <div>
            <span className="block text-sm font-semibold text-[#0b1220]">Image suggestions</span>
            <span className="block text-xs text-[#475569] mt-0.5">
              Descriptions, keyword alt text, and captions per section.
            </span>
          </div>
        </label>

        <label className="flex items-start gap-3 p-3.5 rounded-xl border border-[#d5e3f1] hover:bg-[#f4f8fc] transition-colors cursor-pointer">
          <input
            type="checkbox"
            checked={config.hasLinks}
            onChange={(e) => onChange({ hasLinks: e.target.checked })}
            className="w-4 h-4 accent-[#2563eb] mt-0.5 shrink-0 cursor-pointer"
          />
          <div>
            <span className="block text-sm font-semibold text-[#0b1220]">Internal &amp; external links</span>
            <span className="block text-xs text-[#475569] mt-0.5">
              Anchor suggestions and 2–3 authoritative external citations.
            </span>
          </div>
        </label>

        <label className="flex items-start gap-3 p-3.5 rounded-xl border border-[#d5e3f1] hover:bg-[#f4f8fc] transition-colors cursor-pointer">
          <input
            type="checkbox"
            checked={config.hasSources}
            onChange={(e) => onChange({ hasSources: e.target.checked })}
            className="w-4 h-4 accent-[#2563eb] mt-0.5 shrink-0 cursor-pointer"
          />
          <div>
            <span className="block text-sm font-semibold text-[#0b1220]">Sources list</span>
            <span className="block text-xs text-[#475569] mt-0.5">
              Appends sources used and marks uncertain facts with [verify].
            </span>
          </div>
        </label>

        <div>
          <label htmlFor="media-output-format" className="block text-sm font-semibold text-[#0b1220] mb-1.5">
            Output format
          </label>
          <select
            id="media-output-format"
            value={config.outputFormat}
            onChange={(e) =>
              onChange({ outputFormat: e.target.value as BlogPostConfig['outputFormat'] })
            }
            className="w-full min-h-[42px] bg-white border border-[#b6cde3] text-[#0b1220] text-sm rounded-xl px-3.5 py-2 focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-[#2563eb] cursor-pointer"
          >
            <option value="Markdown">Clean Markdown</option>
            <option value="HTML">Semantic HTML</option>
            <option value="Markdown + FAQ Schema">Markdown + FAQ Schema</option>
          </select>
        </div>
      </div>
    </section>
  );
};
