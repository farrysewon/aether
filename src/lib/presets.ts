/**
 * Endpoint presets for common OpenAI-compatible providers.
 * Users can override any of these in the Settings dialog.
 */
export interface Preset {
  id: string;
  name: string;
  description: string;
  baseURL: string;
  defaultModel: string;
  models: string[];
  /** Hint shown next to the API key field. */
  apiKeyHint?: string;
  /** Marketing color for the badge. */
  accent?: string;
  signupUrl?: string;
}

export const PRESETS: Preset[] = [
  {
    id: "mimo",
    name: "Xiaomi MiMo",
    description:
      "Xiaomi's open MiMo V2.5 series — reasoning, multimodal and TTS. OpenAI-compatible.",
    baseURL: "https://api.xiaomimimo.com/v1",
    defaultModel: "mimo-v2.5-reasoning",
    models: [
      "mimo-v2.5-reasoning",
      "mimo-v2.5-flagship",
      "mimo-v2.5-vision",
      "mimo-v2.5-mini",
    ],
    apiKeyHint: "Get a key at platform.xiaomimimo.com",
    accent: "#ff6900",
    signupUrl: "https://platform.xiaomimimo.com/",
  },
  {
    id: "openai",
    name: "OpenAI",
    description: "Official OpenAI API.",
    baseURL: "https://api.openai.com/v1",
    defaultModel: "gpt-4o-mini",
    models: ["gpt-4o", "gpt-4o-mini", "gpt-4.1", "gpt-4.1-mini", "o4-mini"],
    apiKeyHint: "sk-... — platform.openai.com/api-keys",
    accent: "#10a37f",
    signupUrl: "https://platform.openai.com/api-keys",
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    description: "DeepSeek-Chat and DeepSeek-Reasoner (R1).",
    baseURL: "https://api.deepseek.com/v1",
    defaultModel: "deepseek-chat",
    models: ["deepseek-chat", "deepseek-reasoner"],
    apiKeyHint: "platform.deepseek.com",
    accent: "#4d6bfe",
    signupUrl: "https://platform.deepseek.com/api_keys",
  },
  {
    id: "groq",
    name: "Groq",
    description: "Groq LPU inference — very fast Llama, Qwen, Kimi.",
    baseURL: "https://api.groq.com/openai/v1",
    defaultModel: "llama-3.3-70b-versatile",
    models: [
      "llama-3.3-70b-versatile",
      "llama-3.1-8b-instant",
      "qwen-2.5-32b",
      "moonshotai/kimi-k2-instruct",
    ],
    apiKeyHint: "console.groq.com",
    accent: "#f55036",
    signupUrl: "https://console.groq.com/keys",
  },
  {
    id: "ollama",
    name: "Ollama (local)",
    description:
      "Run open-source models locally. Make sure `ollama serve` is running.",
    baseURL: "http://localhost:11434/v1",
    defaultModel: "llama3.2",
    models: ["llama3.2", "qwen2.5", "mistral", "deepseek-r1:7b"],
    apiKeyHint: "Not required (use 'ollama' as a placeholder)",
    accent: "#000000",
    signupUrl: "https://ollama.com/download",
  },
  {
    id: "custom",
    name: "Custom endpoint",
    description: "Any OpenAI-compatible /v1/chat/completions endpoint.",
    baseURL: "",
    defaultModel: "",
    models: [],
    accent: "#737373",
  },
];

export function getPreset(id: string): Preset {
  return PRESETS.find((p) => p.id === id) ?? PRESETS[0];
}
