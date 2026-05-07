"use client";

import { useEffect, useState } from "react";
import {
  Eye,
  EyeOff,
  ExternalLink,
  Save,
  X,
} from "lucide-react";
import type { Settings } from "@/lib/types";
import { DEFAULT_SYSTEM_PROMPT } from "@/lib/types";
import { getPreset, PRESETS } from "@/lib/presets";
import { cn } from "@/lib/utils";

interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
  settings: Settings;
  onSave: (s: Settings) => void;
}

export function SettingsDialog({
  open,
  onClose,
  settings,
  onSave,
}: SettingsDialogProps) {
  const [draft, setDraft] = useState<Settings>(settings);
  const [showKey, setShowKey] = useState(false);
  const preset = getPreset(draft.presetId);

  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDraft(settings);
      setShowKey(false);
    }
  }, [open, settings]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  if (!open) return null;

  const isCustomModel =
    preset.models.length === 0 || !preset.models.includes(draft.model);

  const choosePreset = (id: string) => {
    const p = getPreset(id);
    setDraft((d) => ({
      ...d,
      presetId: id,
      baseURL: p.baseURL || d.baseURL,
      model: p.defaultModel || d.model,
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="aether-fade-up flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-2xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-3">
          <h2 className="text-base font-semibold">Settings</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Close settings"
          >
            <X size={16} />
          </button>
        </div>

        <div className="aether-scroll flex-1 overflow-y-auto px-5 py-4">
          <section className="mb-5">
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Provider preset
            </label>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => choosePreset(p.id)}
                  className={cn(
                    "flex flex-col items-start gap-0.5 rounded-md border px-2.5 py-2 text-left text-xs transition",
                    draft.presetId === p.id
                      ? "border-foreground bg-muted"
                      : "border-border hover:border-ring hover:bg-muted/50",
                  )}
                >
                  <span
                    className="inline-block h-1.5 w-6 rounded-full"
                    style={{ background: p.accent ?? "#737373" }}
                  />
                  <span className="font-medium text-foreground">{p.name}</span>
                  <span className="text-[10px] text-muted-foreground line-clamp-2">
                    {p.description}
                  </span>
                </button>
              ))}
            </div>
            {preset.signupUrl && (
              <a
                href={preset.signupUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-xs text-blue-500 hover:underline"
              >
                Get an API key for {preset.name}
                <ExternalLink size={11} />
              </a>
            )}
          </section>

          <Field label="Base URL" hint="OpenAI-compatible /v1 endpoint.">
            <input
              type="text"
              value={draft.baseURL}
              onChange={(e) =>
                setDraft((d) => ({ ...d, baseURL: e.target.value }))
              }
              placeholder="https://api.example.com/v1"
              className="aether-input"
            />
          </Field>

          <Field
            label="API key"
            hint={preset.apiKeyHint ?? "Stored only in your browser (localStorage)."}
          >
            <div className="relative">
              <input
                type={showKey ? "text" : "password"}
                value={draft.apiKey}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, apiKey: e.target.value }))
                }
                placeholder="sk-…"
                className="aether-input pr-10 font-mono"
                autoComplete="off"
                spellCheck={false}
              />
              <button
                type="button"
                onClick={() => setShowKey((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
                aria-label={showKey ? "Hide key" : "Show key"}
              >
                {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </Field>

          <Field label="Model">
            {preset.models.length > 0 && (
              <div className="mb-1.5 flex flex-wrap gap-1">
                {preset.models.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setDraft((d) => ({ ...d, model: m }))}
                    className={cn(
                      "rounded-full border px-2.5 py-0.5 font-mono text-[11px] transition",
                      draft.model === m
                        ? "border-foreground bg-foreground text-background"
                        : "border-border text-muted-foreground hover:border-ring hover:text-foreground",
                    )}
                  >
                    {m}
                  </button>
                ))}
              </div>
            )}
            <input
              type="text"
              value={draft.model}
              onChange={(e) =>
                setDraft((d) => ({ ...d, model: e.target.value }))
              }
              placeholder="model-name"
              className={cn("aether-input font-mono", isCustomModel && "border-ring")}
            />
          </Field>

          <Field
            label={`Temperature: ${draft.temperature.toFixed(2)}`}
            hint="0 = deterministic, 1+ = creative"
          >
            <input
              type="range"
              min={0}
              max={2}
              step={0.05}
              value={draft.temperature}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  temperature: Number(e.target.value),
                }))
              }
              className="w-full accent-blue-500"
            />
          </Field>

          <Field
            label="System prompt"
            hint="Sets the assistant's persona and behavior."
            actions={
              <button
                type="button"
                className="text-[11px] text-muted-foreground hover:text-foreground hover:underline"
                onClick={() =>
                  setDraft((d) => ({
                    ...d,
                    systemPrompt: DEFAULT_SYSTEM_PROMPT,
                  }))
                }
              >
                Reset to default
              </button>
            }
          >
            <textarea
              value={draft.systemPrompt}
              onChange={(e) =>
                setDraft((d) => ({ ...d, systemPrompt: e.target.value }))
              }
              rows={4}
              className="aether-input resize-none"
            />
          </Field>

          <div className="mt-2 flex flex-col gap-2">
            <Toggle
              label="Stream responses"
              hint="Token-by-token streaming via SSE."
              checked={draft.streamingEnabled}
              onChange={(v) =>
                setDraft((d) => ({ ...d, streamingEnabled: v }))
              }
            />
            <Toggle
              label="Show model reasoning"
              hint="Display chain-of-thought from reasoning models when provided."
              checked={draft.showReasoning}
              onChange={(v) => setDraft((d) => ({ ...d, showReasoning: v }))}
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-border bg-muted/30 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onSave(draft)}
            className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-sm font-medium text-background transition hover:opacity-90"
          >
            <Save size={14} />
            Save
          </button>
        </div>

        <style jsx>{`
          :global(.aether-input) {
            display: block;
            width: 100%;
            border-radius: 0.5rem;
            border: 1px solid hsl(var(--border));
            background: hsl(var(--background));
            padding: 0.5rem 0.75rem;
            font-size: 0.875rem;
            outline: none;
            transition: border-color 0.15s;
          }
          :global(.aether-input:focus) {
            border-color: hsl(var(--ring));
          }
        `}</style>
      </div>
    </div>
  );
}

function Field({
  label,
  hint,
  actions,
  children,
}: {
  label: string;
  hint?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-4">
      <div className="mb-1.5 flex items-center justify-between">
        <label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {label}
        </label>
        {actions}
      </div>
      {children}
      {hint && (
        <p className="mt-1 text-[11px] text-muted-foreground/80">{hint}</p>
      )}
    </div>
  );
}

function Toggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex items-start justify-between gap-3 rounded-md border border-border bg-muted/30 px-3 py-2 text-left transition hover:bg-muted/50"
    >
      <div>
        <p className="text-sm font-medium">{label}</p>
        {hint && (
          <p className="text-[11px] text-muted-foreground">{hint}</p>
        )}
      </div>
      <span
        className={cn(
          "mt-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full border border-border p-0.5 transition",
          checked ? "bg-foreground" : "bg-muted",
        )}
      >
        <span
          className={cn(
            "h-3.5 w-3.5 rounded-full bg-background shadow transition",
            checked ? "translate-x-4" : "translate-x-0",
          )}
        />
      </span>
    </button>
  );
}
