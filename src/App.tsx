import React, { useState, useEffect, useCallback } from 'react';
import { ArrowRight, Copy, Check, SlidersHorizontal, AlertCircle } from 'lucide-react';
import type { BlogPostConfig, SavedTemplate } from './types';
import {
  DEFAULT_CONFIG,
  estimatePromptMetrics,
  generateClaudePrompt,
  readStorageWithMigration,
} from './utils/promptGenerator';
import {
  fetchAuthStatus,
  fetchDefaultPrompt,
  logoutOwner,
  resetDefaultPrompt,
  saveDefaultPrompt,
} from './utils/api';
import type { AuthSuccessResponse } from './utils/api';
import { BUILT_IN_PRESETS } from './data/presets';
import { AuthGate } from './components/AuthGate';
import { Header } from './components/Header';
import { PresetsBar } from './components/PresetsBar';
import { HeroBanner } from './components/HeroBanner';
import { CoreSettings } from './components/CoreSettings';
import { StructureSettings } from './components/StructureSettings';
import { MediaSettings } from './components/MediaSettings';
import { PromptResultModal } from './components/PromptResultModal';
import { DefaultPromptModal } from './components/DefaultPromptModal';
import { AccountModal } from './components/AccountModal';
import { SaveTemplateModal } from './components/SaveTemplateModal';
import { HelpModal } from './components/HelpModal';

const STORAGE_KEY_TEMPLATES = 'seo_writer_saved_templates_v1';
const LEGACY_KEY_TEMPLATES = 'promptcraft_saved_templates_v1';
const STORAGE_KEY_CONFIG = 'seo_writer_active_config_v1';
const LEGACY_KEY_CONFIG = 'promptcraft_active_config_v1';

export default function App() {
  // Authentication state (token lives strictly in React memory)
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [setupRequired, setSetupRequired] = useState(false);
  const [authSource, setAuthSource] = useState<'env' | 'local'>('local');
  const [token, setToken] = useState<string | null>(null);
  const [username, setUsername] = useState<string | null>(null);

  // Server-persisted custom default prompt template
  const [customDefaultPrompt, setCustomDefaultPrompt] = useState<string | null>(null);
  const [defaultPromptUpdatedAt, setDefaultPromptUpdatedAt] = useState<number | null>(null);

  // Active article config (with automatic migration from previous storage key)
  const [config, setConfig] = useState<BlogPostConfig>(() => {
    try {
      const saved = readStorageWithMigration(STORAGE_KEY_CONFIG, LEGACY_KEY_CONFIG);
      if (saved) {
        return { ...DEFAULT_CONFIG, ...JSON.parse(saved) };
      }
    } catch {
      // Fall back to default config on malformed local storage
    }
    return DEFAULT_CONFIG;
  });

  // Saved templates
  const [savedTemplates, setSavedTemplates] = useState<SavedTemplate[]>(() => {
    try {
      const saved = readStorageWithMigration(STORAGE_KEY_TEMPLATES, LEGACY_KEY_TEMPLATES);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // Fall back to starter presets
    }
    return [BUILT_IN_PRESETS[0], BUILT_IN_PRESETS[1]];
  });

  // Modals & UI feedback
  const [isPromptModalOpen, setIsPromptModalOpen] = useState(false);
  const [isDefaultPromptOpen, setIsDefaultPromptOpen] = useState(false);
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const [copiedNotification, setCopiedNotification] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const checkStatus = useCallback(async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const status = await fetchAuthStatus();
      setSetupRequired(status.setupRequired);
      setAuthSource(status.authSource);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Unable to reach Seo Writer server.'
      );
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    checkStatus();
  }, [checkStatus]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(config));
    } catch {
      // Ignore storage quota or private mode issues
    }
  }, [config]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_TEMPLATES, JSON.stringify(savedTemplates));
    } catch {
      // Ignore storage quota issues
    }
  }, [savedTemplates]);

  const currentPrompt = generateClaudePrompt(config, customDefaultPrompt);
  const metrics = estimatePromptMetrics(currentPrompt);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2800);
  };

  const handleAuthenticated = async (response: AuthSuccessResponse) => {
    setToken(response.token);
    setUsername(response.username);
    setAuthSource(response.authSource);
    setSetupRequired(false);
    setCustomDefaultPrompt(response.defaultPromptTemplate);
    setDefaultPromptUpdatedAt(response.defaultPromptUpdatedAt);

    // Ensure latest template is synced
    try {
      const promptData = await fetchDefaultPrompt(response.token);
      setCustomDefaultPrompt(promptData.defaultPromptTemplate);
      setDefaultPromptUpdatedAt(promptData.defaultPromptUpdatedAt);
    } catch {
      // Keep data returned during login
    }
  };

  const handleSignOut = async () => {
    const activeToken = token;
    setToken(null);
    setUsername(null);
    setIsAccountModalOpen(false);
    setIsDefaultPromptOpen(false);
    setIsPromptModalOpen(false);
    try {
      await logoutOwner(activeToken);
    } catch {
      // Session cleared client-side regardless
    }
    await checkStatus();
  };

  const handleCredentialsUpdated = (nextToken: string, nextUsername: string) => {
    setToken(nextToken);
    setUsername(nextUsername);
    showToast('Login credentials updated');
  };

  const handleSaveDefaultPrompt = async (template: string) => {
    if (!token) throw new Error('Please sign in again.');
    const saved = await saveDefaultPrompt(token, template);
    setCustomDefaultPrompt(saved.defaultPromptTemplate);
    setDefaultPromptUpdatedAt(saved.defaultPromptUpdatedAt);
    showToast('Default prompt saved');
  };

  const handleResetDefaultPrompt = async () => {
    if (!token) throw new Error('Please sign in again.');
    const cleared = await resetDefaultPrompt(token);
    setCustomDefaultPrompt(cleared.defaultPromptTemplate);
    setDefaultPromptUpdatedAt(cleared.defaultPromptUpdatedAt);
    showToast('Default prompt reset');
  };

  const updateConfig = (updates: Partial<BlogPostConfig>) => {
    if (updates.keyword !== undefined && updates.keyword.trim() && validationError) {
      setValidationError(null);
    }
    setConfig((prev) => ({ ...prev, ...updates }));
  };

  const handleRun = () => {
    if (!config.keyword.trim()) {
      setValidationError('Please enter a main keyword before generating your prompt.');
      const inputEl = document.getElementById('brief-main-keyword');
      if (inputEl) {
        inputEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        inputEl.focus();
      }
      return;
    }
    setValidationError(null);
    setIsPromptModalOpen(true);
  };

  const handleQuickCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentPrompt);
      setCopiedNotification(true);
      showToast('Prompt copied for Claude');
      setTimeout(() => setCopiedNotification(false), 2200);
    } catch {
      showToast('Clipboard access unavailable');
    }
  };

  const handleSaveTemplate = (name: string, description: string) => {
    const newTemplate: SavedTemplate = {
      id: `tmpl-${Date.now()}`,
      name,
      description,
      createdAt: Date.now(),
      config: { ...config },
    };
    setSavedTemplates((prev) => [newTemplate, ...prev]);
    showToast(`Saved "${name}"`);
  };

  const handleDeleteTemplate = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSavedTemplates((prev) => prev.filter((t) => t.id !== id));
    showToast('Template removed');
  };

  const handleSelectTemplate = (template: SavedTemplate) => {
    setConfig({ ...template.config });
    setValidationError(null);
    showToast(`Loaded "${template.name}"`);
  };

  const handleResetToDefault = () => {
    setConfig(DEFAULT_CONFIG);
    setValidationError(null);
    showToast('Inputs reset to defaults');
  };

  // Loading auth state
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#f4f8fc] flex items-center justify-center px-4">
        <div className="text-center space-y-3">
          <div className="inline-block w-7 h-7 border-2 border-[#2563eb] border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-medium text-[#475569]">Loading Seo Writer...</p>
        </div>
      </div>
    );
  }

  // Server connection error state
  if (authError && !token) {
    return (
      <div className="min-h-screen bg-[#f4f8fc] flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white border border-[#d5e3f1] rounded-2xl p-6 text-center space-y-4">
          <AlertCircle className="w-8 h-8 text-red-600 mx-auto" />
          <div>
            <h1 className="text-lg font-bold text-[#0b1220]">Connection issue</h1>
            <p className="text-sm text-[#475569] mt-1">{authError}</p>
          </div>
          <button
            type="button"
            onClick={checkStatus}
            className="px-5 py-2.5 bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-semibold rounded-xl cursor-pointer transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Auth Gate (Setup or Sign In)
  if (!token || !username) {
    return <AuthGate setupRequired={setupRequired} onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div id="builder" className="min-h-screen bg-[#f4f8fc] text-[#0b1220] antialiased pb-12 md:pb-24">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed top-20 right-5 z-50 bg-[#0b1220] text-white px-4 py-2.5 rounded-xl shadow-lg text-xs font-semibold flex items-center gap-2 border border-[#1e293b] animate-slideDown"
        >
          <Check className="w-4 h-4 text-[#38bdf8]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Clean 3-Zone Top Bar */}
      <Header
        activeSection={isDefaultPromptOpen ? 'prompt' : 'builder'}
        onGoBuilder={() => {
          setIsDefaultPromptOpen(false);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenPromptEditor={() => setIsDefaultPromptOpen(true)}
        onOpenAccount={() => setIsAccountModalOpen(true)}
        onOpenHelp={() => setIsHelpModalOpen(true)}
        onGeneratePrompt={handleRun}
      />

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <PresetsBar onSelectPreset={handleSelectTemplate} activeKeyword={config.keyword} />

        <HeroBanner
          config={config}
          onChange={updateConfig}
          onRun={handleRun}
          onSaveTemplateClick={() => setIsSaveModalOpen(true)}
          savedTemplates={savedTemplates}
          onSelectTemplate={handleSelectTemplate}
          onDeleteTemplate={handleDeleteTemplate}
          onResetToDefault={handleResetToDefault}
          validationError={validationError}
        />

        <CoreSettings config={config} onChange={updateConfig} />

        <StructureSettings config={config} onChange={updateConfig} />

        <MediaSettings config={config} onChange={updateConfig} />

        {/* Live Compiled Prompt Preview */}
        <section
          aria-labelledby="live-preview-heading"
          className="bg-[#0b1220] text-white rounded-2xl p-5 sm:p-6 my-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div>
              <h2 id="live-preview-heading" className="font-bold text-lg">
                Live Prompt Preview
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                {customDefaultPrompt ? 'Using custom default prompt' : 'Using built-in default prompt'}
                <span aria-hidden="true"> · </span>
                <span className="font-mono tabular-nums">{metrics.words.toLocaleString()} words</span>
                <span aria-hidden="true"> · </span>
                <span className="font-mono tabular-nums">~{metrics.estimatedTokens.toLocaleString()} tokens</span>
              </p>
            </div>

            <div className="flex items-center flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setIsDefaultPromptOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15 text-white border border-white/15 transition-colors cursor-pointer whitespace-nowrap min-h-[40px]"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Edit Default Prompt</span>
              </button>

              <button
                type="button"
                onClick={handleQuickCopy}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[40px] ${
                  copiedNotification
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#2563eb] hover:bg-[#1d4ed8] text-white'
                }`}
              >
                {copiedNotification ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedNotification ? 'Copied' : 'Copy Prompt'}</span>
              </button>

              <button
                type="button"
                onClick={handleRun}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-white hover:bg-[#eaf3fb] text-[#0b1220] transition-colors cursor-pointer whitespace-nowrap min-h-[40px]"
              >
                <span>Open Full View</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <pre className="mt-4 bg-black/35 p-4 rounded-xl text-xs text-slate-200 font-mono whitespace-pre-wrap max-h-56 overflow-y-auto border border-white/10 leading-relaxed selection:bg-[#2563eb] selection:text-white">
            {currentPrompt}
          </pre>
        </section>

        <footer className="py-4 text-center text-xs text-[#64748b]">
          Seo Writer · Private prompt studio for Claude AI
        </footer>
      </main>

      {/* Desktop-only Quick Action Bar (preserves mobile <=15% sticky cap) */}
      <div className="hidden md:block fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-sm border-t border-[#d5e3f1] py-3 px-6 z-20">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#0b1220] truncate">
              {config.keyword || 'Enter a main keyword'}
            </div>
            <div className="text-xs text-[#64748b] truncate">
              {config.language} · {config.targetCountry} ·{' '}
              {config.hasYouTubeVideo ? `YouTube (${config.youtubeVideoCount})` : 'No YouTube'}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleQuickCopy}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-white text-[#0b1220] hover:bg-[#eaf3fb] border border-[#b6cde3] transition-colors cursor-pointer whitespace-nowrap min-h-[40px]"
            >
              {copiedNotification ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedNotification ? 'Copied' : 'Copy Prompt'}</span>
            </button>

            <button
              type="button"
              onClick={handleRun}
              className="inline-flex items-center gap-2 px-5 py-2 bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-semibold rounded-xl text-xs cursor-pointer transition-colors whitespace-nowrap min-h-[40px]"
            >
              <span>Generate Prompt</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <PromptResultModal
        isOpen={isPromptModalOpen}
        onClose={() => setIsPromptModalOpen(false)}
        promptText={currentPrompt}
        config={config}
        usingCustomDefaultPrompt={customDefaultPrompt !== null}
      />

      <DefaultPromptModal
        isOpen={isDefaultPromptOpen}
        onClose={() => setIsDefaultPromptOpen(false)}
        savedTemplate={customDefaultPrompt}
        updatedAt={defaultPromptUpdatedAt}
        config={config}
        onSaveTemplate={handleSaveDefaultPrompt}
        onResetTemplate={handleResetDefaultPrompt}
      />

      <AccountModal
        isOpen={isAccountModalOpen}
        onClose={() => setIsAccountModalOpen(false)}
        token={token}
        username={username}
        authSource={authSource}
        onCredentialsUpdated={handleCredentialsUpdated}
        onSignOut={handleSignOut}
      />

      <SaveTemplateModal
        isOpen={isSaveModalOpen}
        onClose={() => setIsSaveModalOpen(false)}
        onSave={handleSaveTemplate}
        currentKeyword={config.keyword}
      />

      <HelpModal isOpen={isHelpModalOpen} onClose={() => setIsHelpModalOpen(false)} />
    </div>
  );
}
