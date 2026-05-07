"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Conversation, Message, Settings } from "@/lib/types";
import { streamChatCompletion } from "@/lib/streaming";
import {
  loadActiveId,
  loadConversations,
  loadSettings,
  saveActiveId,
  saveConversations,
  saveSettings,
} from "@/lib/storage";
import { uid } from "@/lib/utils";

function newConversation(): Conversation {
  const now = Date.now();
  return {
    id: uid(),
    title: "New chat",
    messages: [],
    createdAt: now,
    updatedAt: now,
  };
}

function deriveTitle(text: string): string {
  const trimmed = text.trim().replace(/\s+/g, " ");
  if (!trimmed) return "New chat";
  return trimmed.length > 48 ? trimmed.slice(0, 48) + "…" : trimmed;
}

export function useChat() {
  const [hydrated, setHydrated] = useState(false);
  const [settings, setSettingsState] = useState<Settings | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveIdState] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  // Hydrate from localStorage once on mount.
  useEffect(() => {
    const s = loadSettings();
    const all = loadConversations();
    const aId = loadActiveId();
    /* eslint-disable react-hooks/set-state-in-effect */
    setSettingsState(s);
    setConversations(all);
    setActiveIdState(aId && all.some((c) => c.id === aId) ? aId : null);
    setHydrated(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    if (hydrated) saveConversations(conversations);
  }, [conversations, hydrated]);

  useEffect(() => {
    if (hydrated) saveActiveId(activeId);
  }, [activeId, hydrated]);

  useEffect(() => {
    if (hydrated && settings) saveSettings(settings);
  }, [settings, hydrated]);

  const updateSettings = useCallback((s: Settings) => {
    setSettingsState(s);
  }, []);

  const newChat = useCallback(() => {
    const c = newConversation();
    setConversations((cs) => [c, ...cs]);
    setActiveIdState(c.id);
    return c.id;
  }, []);

  const ensureActive = useCallback((): string => {
    if (activeId && conversations.some((c) => c.id === activeId)) {
      return activeId;
    }
    return newChat();
  }, [activeId, conversations, newChat]);

  const select = useCallback((id: string) => {
    setActiveIdState(id);
  }, []);

  const removeConversation = useCallback((id: string) => {
    setConversations((cs) => {
      const filtered = cs.filter((c) => c.id !== id);
      return filtered;
    });
    setActiveIdState((cur) => (cur === id ? null : cur));
  }, []);

  const renameConversation = useCallback((id: string, title: string) => {
    setConversations((cs) =>
      cs.map((c) => (c.id === id ? { ...c, title, updatedAt: Date.now() } : c)),
    );
  }, []);

  const clearAll = useCallback(() => {
    setConversations([]);
    setActiveIdState(null);
  }, []);

  /** Mutate one message inside the active conversation. */
  const patchMessage = useCallback(
    (cId: string, mId: string, patch: Partial<Message>) => {
      setConversations((cs) =>
        cs.map((c) =>
          c.id === cId
            ? {
                ...c,
                updatedAt: Date.now(),
                messages: c.messages.map((m) =>
                  m.id === mId ? { ...m, ...patch } : m,
                ),
              }
            : c,
        ),
      );
    },
    [],
  );

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
  }, []);

  const runAssistant = useCallback(
    async (cId: string, history: Message[]) => {
      if (!settings) return;
      const assistantId = uid();
      const start = Date.now();
      const assistant: Message = {
        id: assistantId,
        role: "assistant",
        content: "",
        reasoning: "",
        streaming: true,
        createdAt: start,
      };
      setConversations((cs) =>
        cs.map((c) =>
          c.id === cId
            ? {
                ...c,
                updatedAt: Date.now(),
                messages: [...c.messages, assistant],
              }
            : c,
        ),
      );

      const controller = new AbortController();
      abortRef.current = controller;
      setBusy(true);

      const apiMessages: Array<Pick<Message, "role" | "content">> = [];
      if (settings.systemPrompt.trim()) {
        apiMessages.push({ role: "system", content: settings.systemPrompt });
      }
      for (const m of history) {
        if (m.role === "system") continue;
        apiMessages.push({ role: m.role, content: m.content });
      }

      let bufferedContent = "";
      let bufferedReasoning = "";
      let usage:
        | { promptTokens?: number; completionTokens?: number; totalTokens?: number }
        | undefined;

      await streamChatCompletion(settings, apiMessages, controller.signal, {
        onContent: (delta) => {
          bufferedContent += delta;
          patchMessage(cId, assistantId, { content: bufferedContent });
        },
        onReasoning: (delta) => {
          bufferedReasoning += delta;
          patchMessage(cId, assistantId, { reasoning: bufferedReasoning });
        },
        onUsage: (u) => {
          usage = u;
        },
        onDone: () => {
          patchMessage(cId, assistantId, {
            streaming: false,
            stats: {
              ...usage,
              elapsedMs: Date.now() - start,
            },
          });
          setBusy(false);
          abortRef.current = null;
        },
        onError: (err) => {
          patchMessage(cId, assistantId, {
            streaming: false,
            error: err.message,
            stats: { elapsedMs: Date.now() - start },
          });
          setBusy(false);
          abortRef.current = null;
        },
      });
    },
    [settings, patchMessage],
  );

  const send = useCallback(
    (text: string) => {
      if (!settings || busy) return;
      const cId = ensureActive();
      const userMsg: Message = {
        id: uid(),
        role: "user",
        content: text,
        createdAt: Date.now(),
      };
      let nextHistory: Message[] = [];
      setConversations((cs) =>
        cs.map((c) => {
          if (c.id !== cId) return c;
          const isFirst = c.messages.length === 0;
          nextHistory = [...c.messages, userMsg];
          return {
            ...c,
            title: isFirst ? deriveTitle(text) : c.title,
            messages: nextHistory,
            updatedAt: Date.now(),
          };
        }),
      );
      // Defer to allow state to flush before issuing fetch.
      queueMicrotask(() => {
        void runAssistant(cId, nextHistory);
      });
    },
    [settings, busy, ensureActive, runAssistant],
  );

  const regenerate = useCallback(() => {
    if (!activeId || busy) return;
    const conv = conversations.find((c) => c.id === activeId);
    if (!conv) return;
    // Find last user message, drop messages after it.
    let lastUserIdx = -1;
    for (let i = conv.messages.length - 1; i >= 0; i--) {
      if (conv.messages[i].role === "user") {
        lastUserIdx = i;
        break;
      }
    }
    if (lastUserIdx < 0) return;
    const trimmed = conv.messages.slice(0, lastUserIdx + 1);
    setConversations((cs) =>
      cs.map((c) =>
        c.id === activeId
          ? { ...c, messages: trimmed, updatedAt: Date.now() }
          : c,
      ),
    );
    queueMicrotask(() => {
      void runAssistant(activeId, trimmed);
    });
  }, [activeId, busy, conversations, runAssistant]);

  const active =
    conversations.find((c) => c.id === activeId) ?? null;

  return {
    hydrated,
    settings,
    conversations,
    active,
    activeId,
    busy,
    updateSettings,
    newChat,
    select,
    removeConversation,
    renameConversation,
    clearAll,
    send,
    stop,
    regenerate,
  };
}
