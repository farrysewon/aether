"use client";

import type { Conversation, Settings } from "./types";
import { DEFAULT_SYSTEM_PROMPT } from "./types";
import { getPreset, PRESETS } from "./presets";

const SETTINGS_KEY = "aether:settings:v1";
const CONVERSATIONS_KEY = "aether:conversations:v1";
const ACTIVE_CONVERSATION_KEY = "aether:active-conversation:v1";
const THEME_KEY = "aether:theme:v1";

export const DEFAULT_SETTINGS: Settings = {
  presetId: "mimo",
  baseURL: PRESETS[0].baseURL,
  apiKey: "",
  model: PRESETS[0].defaultModel,
  temperature: 0.7,
  systemPrompt: DEFAULT_SYSTEM_PROMPT,
  showReasoning: true,
  streamingEnabled: true,
};

function safeGet<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeSet(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // quota exceeded or unavailable — ignore
  }
}

export function loadSettings(): Settings {
  const stored = safeGet<Partial<Settings> | null>(SETTINGS_KEY, null);
  if (!stored) return DEFAULT_SETTINGS;
  const preset = getPreset(stored.presetId ?? DEFAULT_SETTINGS.presetId);
  return {
    ...DEFAULT_SETTINGS,
    baseURL: preset.baseURL || DEFAULT_SETTINGS.baseURL,
    model: preset.defaultModel || DEFAULT_SETTINGS.model,
    ...stored,
  };
}

export function saveSettings(s: Settings): void {
  safeSet(SETTINGS_KEY, s);
}

export function loadConversations(): Conversation[] {
  return safeGet<Conversation[]>(CONVERSATIONS_KEY, []);
}

export function saveConversations(c: Conversation[]): void {
  safeSet(CONVERSATIONS_KEY, c);
}

export function loadActiveId(): string | null {
  return safeGet<string | null>(ACTIVE_CONVERSATION_KEY, null);
}

export function saveActiveId(id: string | null): void {
  safeSet(ACTIVE_CONVERSATION_KEY, id);
}

export type Theme = "light" | "dark" | "system";

export function loadTheme(): Theme {
  return safeGet<Theme>(THEME_KEY, "system");
}

export function saveTheme(t: Theme): void {
  safeSet(THEME_KEY, t);
}
