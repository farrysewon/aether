export type Role = "system" | "user" | "assistant";

export interface Message {
  id: string;
  role: Role;
  content: string;
  /** Optional reasoning / chain-of-thought emitted by reasoning models. */
  reasoning?: string;
  /** Streaming state for assistant messages. */
  streaming?: boolean;
  /** Token / timing stats for the response. */
  stats?: {
    promptTokens?: number;
    completionTokens?: number;
    totalTokens?: number;
    elapsedMs?: number;
  };
  error?: string;
  createdAt: number;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  /** Per-conversation overrides. */
  systemPrompt?: string;
  model?: string;
  temperature?: number;
  createdAt: number;
  updatedAt: number;
}

export interface Settings {
  baseURL: string;
  apiKey: string;
  model: string;
  temperature: number;
  systemPrompt: string;
  presetId: string;
  showReasoning: boolean;
  streamingEnabled: boolean;
}

export const DEFAULT_SYSTEM_PROMPT =
  "You are Aether, a thoughtful and concise AI assistant. " +
  "Use Markdown when helpful. Prefer fenced code blocks with language tags. " +
  "If a question is ambiguous, ask one focused clarifying question.";
