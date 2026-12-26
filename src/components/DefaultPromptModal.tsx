import React, { useState, useEffect, useRef } from 'react';
import { X, RotateCcw, Save, AlertCircle, CheckCircle2 } from 'lucide-react';
import type { BlogPostConfig } from '../types';
import {
  DEFAULT_PROMPT_TEMPLATE,
  PROMPT_PLACEHOLDERS,
  estimatePromptMetrics,
  generateClaudePrompt,
} from '../utils/promptGenerator';

interface DefaultPromptModalProps {
  isOpen: boolean;
  onClose: () => void;
  savedTemplate: string | null;
  updatedAt: number | null;
  config: BlogPostConfig;
  onSaveTemplate: (template: string) => Promise<void>;
  onResetTemplate: () => Promise<void>;
}

export const DefaultPromptModal: React.FC<DefaultPromptModalProps> = ({
  isOpen,
  onClose,
  savedTemplate,
  updatedAt,
  config,
  onSaveTemplate,
  onResetTemplate,
}) => {
  const [draft, setDraft] = useState(savedTemplate || DEFAULT_PROMPT_TEMPLATE);
  const [activeView, setActiveView] = useState<'edit' | 'preview'>('edit');
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setDraft(savedTemplate || DEFAULT_PROMPT_TEMPLATE);
      setError(null);
      setStatusMessage(null);
      setConfirmingReset(false);
      setActiveView('edit');
    }
  }, [isOpen, savedTemplate]);

  if (!isOpen) return null;

  const isCustomActive = savedTemplate !== null;
  const baseline = savedTemplate || DEFAULT_PROMPT_TEMPLATE;
  const hasUnsavedChanges = draft !== baseline;
  const compiledPreview = generateClaudePrompt(config, draft);
  const metrics = estimatePromptMetrics(compiledPreview);

  const insertPlaceholder = (token: string) => {
    const el = textareaRef.current;
    if (!el) {
      setDraft((prev) => `${prev}${prev.endsWith('\n') || !prev ? '' : ' '}${token}`);
      return;
    }
    const start = el.selectionStart ?? draft.length;
    const end = el.selectionEnd ?? draft.length;
    const next = draft.slice(0, start) + token + draft.slice(end);
    setDraft(next);
    setStatusMessage(null);
    requestAnimationFrame(() => {
      el.focus();
      const cursor = start + token.length;
      el.setSelectionRange(cursor, cursor);
    });
  };

  const handleSave = async () => {
    setError(null);
    setStatusMessage(null);
    if (draft.trim().length < 10) {
      setError('Your default prompt template must be at least 10 characters long.');
      return;
    }
    setSaving(true);
    try {
      await onSaveTemplate(draft);
      setStatusMessage('Custom default prompt saved and active.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save default prompt.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setError(null);
    setStatusMessage(null);
    setResetting(true);
    try {
      await onResetTemplate();
      setDraft(DEFAULT_PROMPT_TEMPLATE);
      setConfirmingReset(false);
      setStatusMessage('Restored built-in default prompt.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset default prompt.');
    } finally {
      setResetting(false);
    }
  };

  const groupedPlaceholders = {
    Inputs: PROMPT_PLACEHOLDERS.filter((p) => p.group === 'Inputs'),
    Details: PROMPT_PLACEHOLDERS.filter((p) => p.group === 'Details'),
    Blocks: PROMPT_PLACEHOLDERS.filter((p) => p.group === 'Blocks'),
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0b1220]/65 flex items-center justify-center p-3 sm:p-5 animate-fadeIn">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="default-prompt-modal-title"
        className="bg-white w-full max-w-6xl rounded-2xl border border-[#d5e3f1] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 bg-[#0b1220] text-white flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 id="default-prompt-modal-title" className="text-lg font-bold truncate">
              Default Prompt Editor
            </h2>
            <p className="text-xs text-slate-300 mt-0.5 truncate">
              {isCustomActive ? 'Using your saved custom template' : 'Using built-in Seo Writer template'}
              {updatedAt ? ` · Saved ${new Date(updatedAt).toLocaleDateString()}` : ''}
              {hasUnsavedChanges ? ' · Unsaved changes' : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close default prompt editor"
            className="p-2 text-slate-300 hover:text-white rounded-lg cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Subheader bar: view toggle + metrics */}
        <div className="px-5 sm:px-6 py-2.5 bg-[#eaf3fb] border-b border-[#d5e3f1] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-white border border-[#d5e3f1] rounded-lg">
            <button
              type="button"
              onClick={() => setActiveView('edit')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer transition-colors whitespace-nowrap ${
                activeView === 'edit' ? 'bg-[#2563eb] text-white' : 'text-[#475569] hover:text-[#0b1220]'
              }`}
            >
              Template Editor
            </button>
            <button
              type="button"
              onClick={() => setActiveView('preview')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer transition-colors whitespace-nowrap ${
                activeView === 'preview' ? 'bg-[#2563eb] text-white' : 'text-[#475569] hover:text-[#0b1220]'
              }`}
            >
              Compiled Preview
            </button>
          </div>

          <div className="text-xs text-[#475569] font-mono tabular-nums flex items-center gap-3">
            <span>{draft.length.toLocaleString()} template chars</span>
            <span aria-hidden="true">·</span>
            <span>{metrics.words.toLocaleString()} output words</span>
            <span aria-hidden="true">·</span>
            <span>~{metrics.estimatedTokens.toLocaleString()} tokens</span>
          </div>
        </div>

        {/* Status messages */}
        {(error || statusMessage) && (
          <div className="px-5 sm:px-6 pt-3">
            {error && (
              <div
                role="alert"
                className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-800"
              >
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            {statusMessage && (
              <div
                role="status"
                className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-800"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{statusMessage}</span>
              </div>
            )}
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {activeView === 'edit' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Editor Area */}
              <div className="lg:col-span-8 flex flex-col">
                <label
                  htmlFor="default-prompt-textarea"
                  className="text-sm font-semibold text-[#0b1220] mb-1.5"
                >
                  Master prompt template
                </label>
                <textarea
                  ref={textareaRef}
                  id="default-prompt-textarea"
                  value={draft}
                  maxLength={50000}
                  onChange={(e) => {
                    setDraft(e.target.value);
                    setStatusMessage(null);
                  }}
                  spellCheck={false}
                  className="w-full min-h-[380px] lg:min-h-[430px] flex-1 p-4 bg-[#0b1220] text-[#f4f8fc] font-mono text-xs sm:text-sm leading-relaxed rounded-xl border border-[#0b1220] focus:outline-none focus:ring-2 focus:ring-[#2563eb] resize-y"
                />
                <p className="text-xs text-[#64748b] mt-2">
                  Use any placeholder on the right—Seo Writer fills them automatically from your form inputs every time you generate a prompt.
                </p>
              </div>

              {/* Dynamic Placeholder Panel */}
              <div className="lg:col-span-4 space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#0b1220]">Insert placeholder</h3>
                  <p className="text-xs text-[#64748b] mt-0.5">
                    Click a token to insert it at your cursor position.
                  </p>
                </div>

                {(['Inputs', 'Details', 'Blocks'] as const).map((group) => (
                  <div key={group} className="space-y-1.5">
                    <div className="text-xs font-semibold text-[#475569]">{group}</div>
                    <div className="flex flex-wrap gap-1.5">
                      {groupedPlaceholders[group].map((item) => (
                        <button
                          key={item.token}
                          type="button"
                          onClick={() => insertPlaceholder(item.token)}
                          title={item.description}
                          className="px-2.5 py-1.5 text-xs font-mono bg-[#eaf3fb] hover:bg-[#e0f2fe] text-[#0b1220] border border-[#d5e3f1] hover:border-[#2563eb] rounded-lg cursor-pointer transition-colors"
                        >
                          {item.token}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-[#0b1220]">
                  Live output with your current article inputs
                </p>
                <span className="text-xs text-[#64748b]">Read-only preview</span>
              </div>
              <pre className="p-5 bg-[#0b1220] text-[#f4f8fc] font-mono text-xs sm:text-sm leading-relaxed rounded-xl whitespace-pre-wrap overflow-x-auto max-h-[460px]">
                {compiledPreview}
              </pre>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-4 bg-[#f4f8fc] border-t border-[#d5e3f1] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {confirmingReset ? (
              <div className="flex items-center gap-2 text-xs">
                <span className="text-[#0b1220] font-medium">Restore built-in default?</span>
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={resetting}
                  className="px-3 py-1.5 rounded-lg bg-[#0b1220] text-white font-semibold cursor-pointer hover:bg-black disabled:opacity-60"
                >
                  {resetting ? 'Restoring...' : 'Yes, Reset'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="px-2.5 py-1.5 text-[#475569] hover:text-[#0b1220] font-medium cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingReset(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#475569] hover:text-[#0b1220] bg-white border border-[#d5e3f1] rounded-xl cursor-pointer transition-colors min-h-[40px]"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset to Built-In Default</span>
              </button>
            )}
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-[#475569] hover:text-[#0b1220] cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2 bg-[#2563eb] hover:bg-[#1d4ed8] disabled:opacity-60 text-white text-sm font-semibold rounded-xl cursor-pointer transition-colors min-h-[40px]"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save Default Prompt'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
