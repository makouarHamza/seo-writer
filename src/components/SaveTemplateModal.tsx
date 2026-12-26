import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

interface SaveTemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (name: string, description: string) => void;
  currentKeyword: string;
}

export const SaveTemplateModal: React.FC<SaveTemplateModalProps> = ({
  isOpen,
  onClose,
  onSave,
  currentKeyword,
}) => {
  const [name, setName] = useState(
    currentKeyword ? `${currentKeyword} Template` : 'Custom Seo Writer Template'
  );
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (isOpen) {
      setName(currentKeyword ? `${currentKeyword} Template` : 'Custom Seo Writer Template');
      setDescription('');
    }
  }, [isOpen, currentKeyword]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave(name.trim(), description.trim());
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0b1220]/60 flex items-center justify-center p-4 animate-fadeIn">
      <div
        className="bg-white w-full max-w-md rounded-2xl shadow-xl border border-[#d5e3f1] overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="save-template-title"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#d5e3f1]">
          <h3 id="save-template-title" className="font-bold text-[#0b1220] text-base">
            Save as template
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-[#475569] hover:text-[#0b1220] p-1.5 rounded-lg cursor-pointer"
            aria-label="Close save template modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label htmlFor="save-tmpl-name" className="block text-sm font-medium text-[#0b1220] mb-1.5">
              Template name
            </label>
            <input
              id="save-tmpl-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Travel guide with YouTube embeds"
              className="w-full min-h-[42px] bg-white border border-[#b6cde3] text-[#0b1220] placeholder:text-[#64748b] text-sm rounded-xl px-3.5 py-2 focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-[#2563eb]"
            />
          </div>

          <div>
            <label htmlFor="save-tmpl-desc" className="block text-sm font-medium text-[#0b1220] mb-1.5">
              Description (optional)
            </label>
            <input
              id="save-tmpl-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short note about when to reuse this setup"
              className="w-full min-h-[42px] bg-white border border-[#b6cde3] text-[#0b1220] placeholder:text-[#64748b] text-sm rounded-xl px-3.5 py-2 focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-[#2563eb]"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-[#475569] hover:text-[#0b1220] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold bg-[#2563eb] hover:bg-[#1d4ed8] text-white rounded-xl transition-colors cursor-pointer min-h-[40px]"
            >
              Save Template
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
