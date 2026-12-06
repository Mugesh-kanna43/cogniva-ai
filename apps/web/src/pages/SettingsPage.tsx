import React, { useState } from 'react';
import { CheckCircle2, Cpu, Shield, Sliders, User } from 'lucide-react';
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
  const { userProfile, updateUserProfile, aiSettings, updateAISettings } = useWorkspace();

  const [nameInput, setNameInput] = useState(userProfile.name);
  const [roleInput, setRoleInput] = useState(userProfile.role);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({ name: nameInput.trim() || userProfile.name, role: roleInput.trim() || userProfile.role });
    setSavedBanner('Workspace profile updated for this session.');
    setTimeout(() => setSavedBanner(null), 2200);
  };

  return (
    <div className="space-y-6">
      {savedBanner && (
        <div className="flex items-center gap-2 rounded-xl border border-cogniva-success/40 bg-cogniva-success/10 px-4 py-2.5 text-xs text-cogniva-success">
          <CheckCircle2 className="h-4 w-4" />
          {savedBanner}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* User Profile */}
        <Card className="p-5 sm:p-6">
          <div className="flex items-center gap-2.5">
            <User className="h-4 w-4 text-cogniva-secondary" />
            <h2 className="text-base font-semibold text-cogniva-text">User Profile</h2>
          </div>
          <p className="mt-1 text-xs text-cogniva-muted">
            Manage your Cogniva AI profile details.
          </p>

          <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
            <div>
              <label htmlFor="settings-name" className="mb-1.5 block text-xs font-medium text-cogniva-muted">
                Display Name
              </label>
              <input
                id="settings-name"
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="w-full rounded-xl border border-cogniva-border bg-cogniva-bg/70 px-3.5 py-2.5 text-sm text-cogniva-text focus:border-cogniva-primary focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="settings-role" className="mb-1.5 block text-xs font-medium text-cogniva-muted">
                Workspace Role
              </label>
              <input
                id="settings-role"
                type="text"
                value={roleInput}
                onChange={(e) => setRoleInput(e.target.value)}
                className="w-full rounded-xl border border-cogniva-border bg-cogniva-bg/70 px-3.5 py-2.5 text-sm text-cogniva-text focus:border-cogniva-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-cogniva-muted">
                Email
              </label>
              <input
                type="email"
                value={userProfile.email}
                disabled
                className="w-full cursor-not-allowed rounded-xl border border-cogniva-border bg-cogniva-cardAlt/50 px-3.5 py-2.5 text-sm text-cogniva-subtle"
              />
            </div>

            <button
              type="submit"
              className="rounded-xl bg-cogniva-primary px-4 py-2 text-xs font-semibold text-white shadow-glow transition hover:bg-cogniva-primaryHover"
            >
              Save Profile
            </button>
          </form>
        </Card>

        {/* AI Model & Hardware Configuration */}
        <Card className="p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Cpu className="h-4 w-4 text-cogniva-secondary" />
              <h2 className="text-base font-semibold text-cogniva-text">
                Local AI Model Configuration
              </h2>
            </div>
            <Badge tone="primary">RTX 3050 • 4 GB VRAM</Badge>
          </div>
          <p className="mt-1 text-xs text-cogniva-muted">
            Pre-configured for 4 GB VRAM + 16 GB RAM with CPU fallback (connects to Ollama in
            Phase 6).
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="llm-select" className="mb-1.5 block text-xs font-medium text-cogniva-muted">
                Local LLM (Ollama)
              </label>
              <select
                id="llm-select"
                value={aiSettings.llmModel}
                onChange={(e) => updateAISettings({ llmModel: e.target.value })}
                className="w-full rounded-xl border border-cogniva-border bg-cogniva-cardAlt px-3.5 py-2.5 text-sm text-cogniva-text focus:border-cogniva-primary focus:outline-none"
              >
                {LLM_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="embed-select" className="mb-1.5 block text-xs font-medium text-cogniva-muted">
                Embedding Model
              </label>
              <select
                id="embed-select"
                value={aiSettings.embeddingModel}
                onChange={(e) => updateAISettings({ embeddingModel: e.target.value })}
                className="w-full rounded-xl border border-cogniva-border bg-cogniva-cardAlt px-3.5 py-2.5 text-sm text-cogniva-text focus:border-cogniva-primary focus:outline-none"
              >
                {EMBEDDING_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-cogniva-border bg-cogniva-cardAlt/60 p-3.5">
              <div>
                <p className="text-xs font-medium text-cogniva-text">CPU Inference Fallback</p>
                <p className="text-[11px] text-cogniva-muted">
                  Automatically fall back to CPU if GPU VRAM is busy
                </p>
              </div>
              <input
                type="checkbox"
                aria-label="Enable CPU inference fallback"
                checked={aiSettings.cpuFallback}
                onChange={(e) => updateAISettings({ cpuFallback: e.target.checked })}
                className="h-4 w-4 rounded border-cogniva-border bg-cogniva-bg text-cogniva-primary"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-medium text-cogniva-muted">
                  Retrieved Chunks (Top-K)
                </span>
                <span className="font-mono text-cogniva-secondary">{aiSettings.topK}</span>
              </div>
              <input
                type="range"
                min={3}
                max={10}
                value={aiSettings.topK}
                onChange={(e) => updateAISettings({ topK: Number(e.target.value) })}
                className="w-full accent-cogniva-primary"
                aria-label="Retrieved chunks top-K"
              />
            </div>
          </div>
        </Card>
      </div>

      {/* Theme & Security Overview */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-center gap-2.5">
            <Sliders className="h-4 w-4 text-cogniva-secondary" />
            <h2 className="text-base font-semibold text-cogniva-text">
              Interface &amp; Theme Preferences
            </h2>
          </div>
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between rounded-xl border border-cogniva-border bg-cogniva-cardAlt/60 p-3.5">
              <div>
                <p className="text-xs font-medium text-cogniva-text">Cogniva Dark Navy Theme</p>
                <p className="text-[11px] text-cogniva-muted">
                  Default enterprise palette (#090914 / #8955E9)
                </p>
              </div>
              <Badge tone="success">Active</Badge>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-cogniva-border bg-cogniva-cardAlt/60 p-3.5">
              <div>
                <p className="text-xs font-medium text-cogniva-text">Compact Card Density</p>
                <p className="text-[11px] text-cogniva-muted">
                  Show tighter spacing for large document tables
                </p>
              </div>
              <input
                type="checkbox"
                aria-label="Toggle compact card density"
                checked={aiSettings.compactDensity}
                onChange={(e) => updateAISettings({ compactDensity: e.target.checked })}
                className="h-4 w-4 rounded border-cogniva-border bg-cogniva-bg text-cogniva-primary"
              />
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2.5">
            <Shield className="h-4 w-4 text-cogniva-secondary" />
            <h2 className="text-base font-semibold text-cogniva-text">
              Security &amp; Data Isolation Policy
            </h2>
          </div>
          <ul className="mt-4 space-y-2 text-xs text-cogniva-muted">
            <li className="rounded-xl border border-cogniva-border bg-cogniva-bg/50 px-3.5 py-2.5">
              Per-user document &amp; Qdrant vector scoping enforced from Phase 3 onward.
            </li>
            <li className="rounded-xl border border-cogniva-border bg-cogniva-bg/50 px-3.5 py-2.5">
              Uploaded files are treated as untrusted data to block prompt injection.
            </li>
          </ul>
        </Card>
      </div>
    </div>
  );
};
