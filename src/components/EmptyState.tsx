"use client";

import {
  BookOpen,
  Code2,
  Lightbulb,
  Sparkles,
  Wand2,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  presetName: string;
  modelName: string;
  apiKeySet: boolean;
  onPick: (prompt: string) => void;
  onOpenSettings: () => void;
}

const SUGGESTIONS = [
  {
    Icon: Code2,
    title: "Explain code",
    prompt:
      "Explain what this Python snippet does step by step:\n```python\ndef quicksort(xs):\n    if len(xs) < 2:\n        return xs\n    p, *rest = xs\n    lo = [x for x in rest if x <= p]\n    hi = [x for x in rest if x > p]\n    return quicksort(lo) + [p] + quicksort(hi)\n```",
  },
  {
    Icon: Wand2,
    title: "Brainstorm features",
    prompt:
      "Brainstorm 5 unique side-project ideas that combine an LLM API with daily-life utility. For each, give a one-line pitch and the simplest MVP scope.",
  },
  {
    Icon: BookOpen,
    title: "Summarize a paper",
    prompt:
      "Summarize the paper 'Attention Is All You Need' for an intermediate ML engineer. Cover the core insight, architecture, and why it mattered, in under 200 words.",
  },
  {
    Icon: Lightbulb,
    title: "Reason through a puzzle",
    prompt:
      "I have 3 boxes labeled 'apples', 'oranges', and 'apples & oranges'. All labels are wrong. I can pick one fruit from one box. How do I correctly label all 3? Show your reasoning.",
  },
];

export function EmptyState({
  presetName,
  modelName,
  apiKeySet,
  onPick,
  onOpenSettings,
}: EmptyStateProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-10 text-center">
      <div className="aether-fade-up flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-purple-500 text-white shadow-lg">
        <Sparkles size={22} />
      </div>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight">
        Welcome to Aether
      </h1>
      <p className="mt-1 max-w-md text-sm text-muted-foreground">
        A privacy-first chat playground for OpenAI-compatible APIs.
        Currently using <span className="font-medium text-foreground">{presetName}</span>{" "}
        · <span className="font-mono text-xs">{modelName || "no model"}</span>
      </p>

      {!apiKeySet && (
        <button
          type="button"
          onClick={onOpenSettings}
          className="mt-4 inline-flex items-center gap-2 rounded-full border border-border bg-muted/40 px-4 py-1.5 text-sm font-medium text-foreground transition hover:bg-muted"
        >
          <Sparkles size={14} />
          Add an API key to get started
        </button>
      )}

      <div
        className={cn(
          "mt-6 grid w-full max-w-2xl grid-cols-1 gap-2 sm:grid-cols-2",
        )}
      >
        {SUGGESTIONS.map(({ Icon, title, prompt }) => (
          <button
            key={title}
            type="button"
            onClick={() => onPick(prompt)}
            className="aether-fade-up group flex items-start gap-3 rounded-xl border border-border bg-muted/30 p-3 text-left transition hover:border-ring hover:bg-muted/60"
          >
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-background text-muted-foreground shadow-sm group-hover:text-foreground">
              <Icon size={14} />
            </span>
            <span className="flex flex-col">
              <span className="text-sm font-medium">{title}</span>
              <span className="line-clamp-2 text-xs text-muted-foreground">
                {prompt.split("\n")[0].replace(/```\w*/g, "").trim()}
              </span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
