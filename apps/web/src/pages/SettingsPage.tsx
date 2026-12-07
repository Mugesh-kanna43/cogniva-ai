import React, { useState } from 'react';
import { CheckCircle2, Cpu, Moon, Sun, User } from 'lucide-react';
import { Badge, Card } from '../components/ui/Primitives';
import { useWorkspace } from '../context/WorkspaceContext';

const LLM_OPTIONS = [
  'qwen2.5:3b (Q4_K_M • 4GB VRAM Safe)',
  'llama3.2:3b (Q4_K_M • 4GB VRAM Safe)',
  'phi3.5:3.8b (Q4_K_M • Balanced)',
];

const EMBEDDING_OPTIONS = [
  'BAAI/bge-small-en-v1.5 (CPU Fast)',
  'sentence-transformers/all-MiniLM-L6-v2 (Lightweight)',
];

export const SettingsPage: React.FC = () => {
  const {
    theme,
    setTheme,
    userProfile,
    updateUserProfile,
    aiSettings,
    updateAISettings,
  } = useWorkspace();

  const [nameInput, setNameInput] = useState(userProfile.name);
  const [roleInput, setRoleInput] = useState(userProfile.role);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      name: nameInput.trim() || userProfile.name,
      role: roleInput.trim() || userProfile.role,
    });
    setSavedBanner('Profile saved.');
    setTimeout(() => setSavedBanner(null), 2200);
  };

  return (
    <div className="max-w-3xl space-y-6">
      {savedBanner && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400">
          <CheckCircle2 className="h-4 w-4" />
          {savedBanner}
        </div>
      )}

      {/* Appearance: Light & Dark Mode */}
      <Card className="p-6">
        <h2 className="text-sm font-semibold text-cogniva-text">Appearance</h2>
        <p className="mt-0.5 text-xs text-cogniva-muted">
          Choose Light or Dark theme for your Cogniva AI workspace.
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold transition ${
              theme === 'light'
                ? 'border-cogniva-primary bg-indigo-50 text-cogniva-primary dark:bg-cogniva-primary/15'
                : 'border-cogniva-border bg-cogniva-cardAlt text-cogniva-muted hover:text-cogniva-text'
            }`}
          >
            <Sun className="h-4 w-4" />
            Light Mode
          </button>

          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold transition ${
              theme === 'dark'
                ? 'border-cogniva-primary bg-indigo-50 text-cogniva-primary dark:bg-cogniva-primary/20 dark:text-cogniva-secondary'
                : 'border-cogniva-border bg-cogniva-cardAlt text-cogniva-muted hover:text-cogniva-text'
            }`}
          >
            <Moon className="h-4 w-4" />
            Dark Mode
          </button>
        </div>
      </Card>

      {/* User Profile */}
      <Card className="p-6">
        <div className="flex items-center gap-2 border-b border-cogniva-border pb-3">
          <User className="h-4 w-4 text-cogniva-primary dark:text-cogniva-secondary" />
          <h2 className="text-sm font-semibold text-cogniva-text">Profile</h2>
        </div>

        <form onSubmit={handleSaveProfile} className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="settings-name"
              className="mb-1.5 block text-xs font-medium text-cogniva-muted"
            >
              Display Name
            </label>
            <input
              id="settings-name"
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="w-full rounded-xl border border-cogniva-border bg-cogniva-cardAlt px-3.5 py-2 text-sm text-cogniva-text focus:border-cogniva-primary focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="settings-role"
              className="mb-1.5 block text-xs font-medium text-cogniva-muted"
            >
              Workspace Role
            </label>
            <input
              id="settings-role"
              type="text"
              value={roleInput}
              onChange={(e) => setRoleInput(e.target.value)}
              className="w-full rounded-xl border border-cogniva-border bg-cogniva-cardAlt px-3.5 py-2 text-sm text-cogniva-text focus:border-cogniva-primary focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2 flex items-center justify-between pt-1">
            <span className="text-xs text-cogniva-subtle">{userProfile.email}</span>
            <button
              type="submit"
              className="rounded-xl bg-cogniva-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-cogniva-primaryHover"
            >
              Save Profile
            </button>
          </div>
        </form>
      </Card>

      {/* Local AI Model Configuration */}
      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cogniva-border pb-3">
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-cogniva-primary dark:text-cogniva-secondary" />
            <h2 className="text-sm font-semibold text-cogniva-text">
              Local AI Model Configuration
            </h2>
          </div>
          <Badge tone="primary">RTX 3050 • 4 GB VRAM</Badge>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="llm-select"
              className="mb-1.5 block text-xs font-medium text-cogniva-muted"
            >
              Local LLM (Ollama)
            </label>
            <select
              id="llm-select"
              value={aiSettings.llmModel}
              onChange={(e) => updateAISettings({ llmModel: e.target.value })}
              className="w-full rounded-xl border border-cogniva-border bg-cogniva-cardAlt px-3.5 py-2 text-sm text-cogniva-text focus:border-cogniva-primary focus:outline-none"
            >
              {LLM_OPTIONS.map((opt) => (
                <option key={opt} value={opt} className="bg-cogniva-card">
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="embed-select"
              className="mb-1.5 block text-xs font-medium text-cogniva-muted"
            >
              Embedding Model
            </label>
            <select
              id="embed-select"
              value={aiSettings.embeddingModel}
              onChange={(e) => updateAISettings({ embeddingModel: e.target.value })}
              className="w-full rounded-xl border border-cogniva-border bg-cogniva-cardAlt px-3.5 py-2 text-sm text-cogniva-text focus:border-cogniva-primary focus:outline-none"
            >
              {EMBEDDING_OPTIONS.map((opt) => (
                <option key={opt} value={opt} className="bg-cogniva-card">
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-cogniva-border pt-4">
          <div>
            <p className="text-xs font-medium text-cogniva-text">CPU Inference Fallback</p>
            <p className="text-[11px] text-cogniva-muted">
              Fall back to CPU automatically if GPU VRAM is busy
            </p>
          </div>
          <input
            type="checkbox"
            aria-label="Enable CPU inference fallback"
            checked={aiSettings.cpuFallback}
            onChange={(e) => updateAISettings({ cpuFallback: e.target.checked })}
            className="h-4 w-4 rounded text-cogniva-primary"
          />
        </div>
      </Card>
    </div>
  );
};
