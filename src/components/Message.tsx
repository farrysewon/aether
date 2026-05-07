"use client";

import { memo, useState } from "react";
import {
  AlertCircle,
  Brain,
  ChevronDown,
  ChevronRight,
  Copy,
  Check,
  RefreshCw,
  Sparkles,
  User,
} from "lucide-react";
import type { Message as MessageType } from "@/lib/types";
import { cn, formatTime } from "@/lib/utils";
import { Markdown } from "./Markdown";

interface MessageProps {
  message: MessageType;
  showReasoning: boolean;
  onRegenerate?: () => void;
  isLast?: boolean;
}

function Reasoning({ text, streaming }: { text: string; streaming?: boolean }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="mb-2 rounded-lg border border-border bg-muted/40 text-sm">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-2 px-3 py-2 text-left text-muted-foreground hover:text-foreground"
      >
        {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        <Brain size={14} />
        <span className="font-medium">Reasoning</span>
        {streaming && (
          <span className="ml-auto text-xs text-muted-foreground">
            thinking…
          </span>
        )}
      </button>
      {open && (
        <div className="border-t border-border px-3 py-2 font-mono text-[12px] leading-relaxed text-muted-foreground whitespace-pre-wrap">
          {text}
          {streaming && <span className="aether-cursor" />}
        </div>
      )}
    </div>
  );
}

export const Message = memo(function Message({
  message,
  showReasoning,
  onRegenerate,
  isLast,
}: MessageProps) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    });
  };

  return (
    <div
      className={cn(
        "group aether-fade-up flex w-full gap-3 px-4 py-4 sm:px-6",
        isUser ? "justify-end" : "justify-start",
      )}
    >
      {!isUser && (
        <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-blue-500 to-purple-500 text-white shadow-sm">
          <Sparkles size={14} />
        </div>
      )}

      <div
        className={cn(
          "flex max-w-[min(48rem,calc(100%-3rem))] flex-col",
          isUser ? "items-end" : "items-start",
        )}
      >
        {message.error && (
          <div className="mb-1 flex items-center gap-1.5 rounded-md border border-red-500/40 bg-red-500/10 px-2.5 py-1 text-xs text-red-500 dark:text-red-400">
            <AlertCircle size={12} />
            <span>{message.error}</span>
          </div>
        )}

        {!isUser && showReasoning && message.reasoning && (
          <Reasoning text={message.reasoning} streaming={message.streaming} />
        )}

        <div
          className={cn(
            "rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed",
            isUser
              ? "bg-bubble-user text-bubble-user-foreground rounded-br-sm shadow-sm"
              : "bg-bubble-assistant text-bubble-assistant-foreground rounded-bl-sm",
          )}
        >
          {isUser ? (
            <div className="whitespace-pre-wrap">{message.content}</div>
          ) : (
            <>
              {message.content ? (
                <Markdown>{message.content}</Markdown>
              ) : message.streaming && !message.reasoning ? (
                <span className="inline-flex items-center gap-1 text-muted-foreground">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />
                  <span
                    className="h-1.5 w-1.5 animate-pulse rounded-full bg-current"
                    style={{ animationDelay: "150ms" }}
                  />
                  <span
                    className="h-1.5 w-1.5 animate-pulse rounded-full bg-current"
                    style={{ animationDelay: "300ms" }}
                  />
                </span>
              ) : null}
              {message.streaming && message.content && (
                <span className="aether-cursor" />
              )}
            </>
          )}
        </div>

        <div
          className={cn(
            "mt-1 flex items-center gap-2 px-1 text-[11px] text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100",
            isUser ? "flex-row-reverse" : "flex-row",
          )}
        >
          <span>{formatTime(message.createdAt)}</span>
          {!message.streaming && message.content && (
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded px-1 py-0.5 hover:bg-muted hover:text-foreground"
              aria-label="Copy message"
            >
              {copied ? <Check size={11} /> : <Copy size={11} />}
              {copied ? "Copied" : "Copy"}
            </button>
          )}
          {!isUser && !message.streaming && isLast && onRegenerate && (
            <button
              type="button"
              onClick={onRegenerate}
              className="inline-flex items-center gap-1 rounded px-1 py-0.5 hover:bg-muted hover:text-foreground"
            >
              <RefreshCw size={11} />
              Regenerate
            </button>
          )}
          {message.stats?.totalTokens != null && (
            <span className="text-muted-foreground/70">
              {message.stats.totalTokens} tok
              {message.stats.elapsedMs
                ? ` · ${(message.stats.elapsedMs / 1000).toFixed(1)}s`
                : ""}
            </span>
          )}
        </div>
      </div>

      {isUser && (
        <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border bg-muted text-muted-foreground">
          <User size={14} />
        </div>
      )}
    </div>
  );
});
