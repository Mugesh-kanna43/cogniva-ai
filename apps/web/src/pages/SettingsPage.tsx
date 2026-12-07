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
    updateUserProfile({
      name: nameInput.trim() || userProfile.name,
      role: roleInput.trim() || userProfile.role,
    });
    setSavedBanner('Workspace profile updated for this session.');
    setTimeout(() => setSavedBanner(null), 2200);
  };

  return (
    <div className="max-w-4xl space-y-6">
      {savedBanner && (
        <div className="flex items-center gap-2 rounded-xl border border-cogniva-success/35 bg-cogniva-success/10 px-4 py-2.5 text-xs text-cogniva-success">
          <CheckCircle2 className="h-4 w-4" />
          {savedBanner}
        </div>
      )}

      {/* User Profile */}
      <Card className="p-6">
        <div className="flex items-center gap-2.5 border-b border-white/[0.06] pb-4">
          <User className="h-4 w-4 text-cogniva-secondary" />
          <div>
            <h2 className="text-sm font-semibold text-cogniva-text">User Profile</h2>
            <p className="text-xs text-cogniva-muted">
              Update your workspace display details.
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="mt-5 grid gap-4 sm:grid-cols-2">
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
              className="w-full rounded-xl border border-white/[0.08] bg-cogniva-bg/70 px-3.5 py-2 text-sm text-cogniva-text focus:border-cogniva-primary focus:outline-none"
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
              className="w-full rounded-xl border border-white/[0.08] bg-cogniva-bg/70 px-3.5 py-2 text-sm text-cogniva-text focus:border-cogniva-primary focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-xs text-cogniva-subtle">
              Account email: {userProfile.email}
            </span>
            <button
              type="submit"
              className="rounded-xl bg-cogniva-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-cogniva-primaryHover"
            >
              Save Profile
            </button>
          </div>
        </form>
      </Card>

      {/* AI Model & Hardware Configuration */}
      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-4">
          <div className="flex items-center gap-2.5">
            <Cpu className="h-4 w-4 text-cogniva-secondary" />
            <div>
              <h2 className="text-sm font-semibold text-cogniva-text">
                Local AI Model Configuration
              </h2>
              <p className="text-xs text-cogniva-muted">
                Sized for 4 GB VRAM + 16 GB RAM (connects to Ollama in Phase 6).
              </p>
            </div>
          </div>
          <Badge tone="primary">RTX 3050 • 4 GB VRAM</Badge>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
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
              className="w-full rounded-xl border border-white/[0.08] bg-cogniva-bg/70 px-3.5 py-2 text-sm text-cogniva-text focus:border-cogniva-primary focus:outline-none"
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
              className="w-full rounded-xl border border-white/[0.08] bg-cogniva-bg/70 px-3.5 py-2 text-sm text-cogniva-text focus:border-cogniva-primary focus:outline-none"
            >
              {EMBEDDING_OPTIONS.map((opt) => (
                <option key={opt} value={opt} className="bg-cogniva-card">
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-5 divide-y divide-white/[0.06] border-t border-white/[0.06]">
          <div className="flex items-center justify-between py-3.5">
            <div>
              <p className="text-xs font-medium text-cogniva-text">CPU Inference Fallback</p>
              <p className="text-[11px] text-cogniva-muted">
                Fall back to CPU automatically if GPU memory is busy
              </p>
            </div>
            <input
              type="checkbox"
              aria-label="Enable CPU inference fallback"
              checked={aiSettings.cpuFallback}
              onChange={(e) => updateAISettings({ cpuFallback: e.target.checked })}
              className="h-4 w-4 rounded border-white/20 bg-cogniva-bg text-cogniva-primary"
            />
          </div>

          <div className="py-3.5">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-medium text-cogniva-text">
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

      {/* Interface & Security */}
      <Card className="p-6">
        <div className="flex items-center gap-2.5 border-b border-white/[0.06] pb-4">
          <Sliders className="h-4 w-4 text-cogniva-secondary" />
          <h2 className="text-sm font-semibold text-cogniva-text">
            Interface &amp; Security
          </h2>
        </div>

        <div className="divide-y divide-white/[0.06]">
          <div className="flex items-center justify-between py-3.5">
            <div>
              <p className="text-xs font-medium text-cogniva-text">Cogniva Dark Navy Theme</p>
              <p className="text-[11px] text-cogniva-muted">
                Default enterprise palette (#090914 / #8955E9)
              </p>
            </div>
            <Badge tone="success">Active</Badge>
          </div>

          <div className="flex items-center justify-between py-3.5">
            <div>
              <p className="text-xs font-medium text-cogniva-text">Compact Card Density</p>
              <p className="text-[11px] text-cogniva-muted">
                Tighter spacing for large document tables
              </p>
            </div>
            <input
              type="checkbox"
              aria-label="Toggle compact card density"
              checked={aiSettings.compactDensity}
              onChange={(e) => updateAISettings({ compactDensity: e.target.checked })}
              className="h-4 w-4 rounded border-white/20 bg-cogniva-bg text-cogniva-primary"
            />
          </div>

          <div className="flex items-start gap-2.5 py-3.5 text-xs text-cogniva-muted">
            <Shield className="mt-0.5 h-4 w-4 shrink-0 text-cogniva-secondary" />
            <span>
              User-level document scoping and untrusted-document prompt-injection guards are
              enforced across backend and Qdrant retrieval phases.
            </span>
          </div>
        </div>
      </Card>
    </div>
  );
};
