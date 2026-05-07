"use client";

import { useEffect, useRef } from "react";
import { Menu, Settings as SettingsIcon, Sparkles } from "lucide-react";
import type { Conversation, Settings } from "@/lib/types";
import { Composer } from "./Composer";
import { EmptyState } from "./EmptyState";
import { Message as MessageView } from "./Message";

interface ChatPanelProps {
  active: Conversation | null;
  settings: Settings;
  busy: boolean;
  onSend: (text: string) => void;
  onStop: () => void;
  onRegenerate: () => void;
  onOpenSettings: () => void;
  onOpenSidebar: () => void;
  presetName: string;
}

export function ChatPanel({
  active,
  settings,
  busy,
  onSend,
  onStop,
  onRegenerate,
  onOpenSettings,
  onOpenSidebar,
  presetName,
}: ChatPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const messages = active?.messages ?? [];
  const lastLen = messages[messages.length - 1]?.content?.length ?? 0;

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages.length, lastLen]);

  const apiKeySet = Boolean(settings.apiKey || settings.presetId === "ollama");

  return (
    <div className="flex h-full min-w-0 flex-1 flex-col">
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border bg-background/80 px-3 backdrop-blur-sm sm:px-4">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground md:hidden"
          aria-label="Open sidebar"
        >
          <Menu size={16} />
        </button>
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-blue-500 to-purple-500 text-white shadow-sm md:hidden">
            <Sparkles size={14} />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-sm font-semibold">
              {active?.title ?? "New chat"}
            </h1>
            <p className="truncate text-[11px] text-muted-foreground">
              {presetName} · <span className="font-mono">{settings.model || "no model"}</span>
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenSettings}
          className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label="Open settings"
          title="Settings"
        >
          <SettingsIcon size={16} />
        </button>
      </header>

      <div
        ref={scrollRef}
        className="aether-scroll flex flex-1 flex-col overflow-y-auto"
      >
        {messages.length === 0 ? (
          <EmptyState
            presetName={presetName}
            modelName={settings.model}
            apiKeySet={apiKeySet}
            onPick={(p) => onSend(p)}
            onOpenSettings={onOpenSettings}
          />
        ) : (
          <div className="mx-auto w-full max-w-3xl py-2">
            {messages.map((m, i) => (
              <MessageView
                key={m.id}
                message={m}
                showReasoning={settings.showReasoning}
                onRegenerate={onRegenerate}
                isLast={i === messages.length - 1}
              />
            ))}
          </div>
        )}
      </div>

      <Composer
        onSend={onSend}
        onStop={onStop}
        busy={busy}
        disabled={!apiKeySet && messages.length === 0 ? false : false}
        placeholder={
          apiKeySet
            ? "Send a message…  (Shift + Enter for newline)"
            : "Add your API key in Settings to chat…"
        }
      />
    </div>
  );
}
