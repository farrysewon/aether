"use client";

import { useEffect, useState } from "react";
import { useChat } from "@/hooks/useChat";
import { getPreset } from "@/lib/presets";
import { ChatPanel } from "./ChatPanel";
import { SettingsDialog } from "./SettingsDialog";
import { Sidebar } from "./Sidebar";

export function AppShell() {
  const chat = useChat();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Auto-open settings the very first time someone lands without an API key.
  useEffect(() => {
    if (!chat.hydrated || !chat.settings) return;
    const isOllama = chat.settings.presetId === "ollama";
    if (!chat.settings.apiKey && !isOllama && chat.conversations.length === 0) {
      // Don't force the dialog — empty state shows a CTA instead.
    }
  }, [chat.hydrated, chat.settings, chat.conversations.length]);

  if (!chat.hydrated || !chat.settings) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
        Loading…
      </div>
    );
  }

  const preset = getPreset(chat.settings.presetId);

  return (
    <div className="flex h-full w-full">
      <Sidebar
        conversations={chat.conversations}
        activeId={chat.activeId}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onSelect={(id) => {
          chat.select(id);
          setSidebarOpen(false);
        }}
        onNew={() => {
          chat.newChat();
          setSidebarOpen(false);
        }}
        onDelete={chat.removeConversation}
        onRename={chat.renameConversation}
        onOpenSettings={() => setSettingsOpen(true)}
        modelLabel={chat.settings.model || "no model"}
        presetLabel={preset.name}
      />
      <ChatPanel
        active={chat.active}
        settings={chat.settings}
        busy={chat.busy}
        onSend={chat.send}
        onStop={chat.stop}
        onRegenerate={chat.regenerate}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenSidebar={() => setSidebarOpen(true)}
        presetName={preset.name}
      />
      <SettingsDialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={chat.settings}
        onSave={(s) => {
          chat.updateSettings(s);
          setSettingsOpen(false);
        }}
      />
    </div>
  );
}
