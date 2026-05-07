import type { Message, Settings } from "./types";

export interface StreamCallbacks {
  onContent: (delta: string) => void;
  onReasoning: (delta: string) => void;
  onUsage: (usage: {
    promptTokens?: number;
    completionTokens?: number;
    totalTokens?: number;
  }) => void;
  onDone: () => void;
  onError: (err: Error) => void;
}

interface ChatChoiceDelta {
  content?: string | null;
  reasoning_content?: string | null;
  reasoning?: string | null;
}

interface ChatStreamChunk {
  choices?: Array<{
    delta?: ChatChoiceDelta;
    finish_reason?: string | null;
  }>;
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
  };
}

interface NonStreamResponse {
  choices?: Array<{
    message?: {
      content?: string;
      reasoning_content?: string;
      reasoning?: string;
    };
  }>;
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
  };
}

function buildEndpoint(baseURL: string): string {
  const trimmed = baseURL.replace(/\/+$/, "");
  if (/\/chat\/completions$/.test(trimmed)) return trimmed;
  return `${trimmed}/chat/completions`;
}

/**
 * Calls an OpenAI-compatible /chat/completions endpoint with optional SSE
 * streaming. Forwards delta tokens (content + reasoning) to callbacks.
 *
 * The signal lets the caller abort the request mid-stream.
 */
export async function streamChatCompletion(
  settings: Settings,
  messages: Array<Pick<Message, "role" | "content">>,
  signal: AbortSignal,
  cb: StreamCallbacks,
): Promise<void> {
  if (!settings.baseURL) {
    cb.onError(new Error("Base URL is not configured. Open Settings to set it."));
    return;
  }

  const url = buildEndpoint(settings.baseURL);
  const useStream = settings.streamingEnabled;

  const body = {
    model: settings.model,
    messages,
    temperature: settings.temperature,
    stream: useStream,
    ...(useStream ? { stream_options: { include_usage: true } } : {}),
  };

  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      signal,
      headers: {
        "Content-Type": "application/json",
        ...(settings.apiKey ? { Authorization: `Bearer ${settings.apiKey}` } : {}),
      },
      body: JSON.stringify(body),
    });
  } catch (err) {
    if ((err as Error).name === "AbortError") {
      cb.onDone();
      return;
    }
    cb.onError(
      new Error(
        `Network error: ${(err as Error).message}. Check the base URL and CORS.`,
      ),
    );
    return;
  }

  if (!res.ok) {
    let detail = `${res.status} ${res.statusText}`;
    try {
      const data = (await res.json()) as { error?: { message?: string } };
      if (data?.error?.message) detail = data.error.message;
    } catch {
      try {
        detail = (await res.text()) || detail;
      } catch {
        // ignore
      }
    }
    cb.onError(new Error(detail));
    return;
  }

  if (!useStream || !res.body) {
    try {
      const data = (await res.json()) as NonStreamResponse;
      const choice = data.choices?.[0]?.message;
      if (choice?.reasoning_content) cb.onReasoning(choice.reasoning_content);
      if (choice?.reasoning) cb.onReasoning(choice.reasoning);
      if (choice?.content) cb.onContent(choice.content);
      if (data.usage) {
        cb.onUsage({
          promptTokens: data.usage.prompt_tokens,
          completionTokens: data.usage.completion_tokens,
          totalTokens: data.usage.total_tokens,
        });
      }
      cb.onDone();
    } catch (err) {
      cb.onError(err as Error);
    }
    return;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      // SSE events are separated by blank lines
      let nl = buffer.indexOf("\n\n");
      while (nl !== -1) {
        const eventBlock = buffer.slice(0, nl);
        buffer = buffer.slice(nl + 2);
        for (const rawLine of eventBlock.split("\n")) {
          const line = rawLine.trim();
          if (!line.startsWith("data:")) continue;
          const data = line.slice(5).trim();
          if (!data) continue;
          if (data === "[DONE]") {
            cb.onDone();
            return;
          }
          try {
            const json = JSON.parse(data) as ChatStreamChunk;
            const delta = json.choices?.[0]?.delta;
            const reasoning = delta?.reasoning_content ?? delta?.reasoning;
            if (reasoning) cb.onReasoning(reasoning);
            if (delta?.content) cb.onContent(delta.content);
            if (json.usage) {
              cb.onUsage({
                promptTokens: json.usage.prompt_tokens,
                completionTokens: json.usage.completion_tokens,
                totalTokens: json.usage.total_tokens,
              });
            }
          } catch {
            // ignore malformed chunks
          }
        }
        nl = buffer.indexOf("\n\n");
      }
    }
    cb.onDone();
  } catch (err) {
    if ((err as Error).name === "AbortError") {
      cb.onDone();
      return;
    }
    cb.onError(err as Error);
  }
}
