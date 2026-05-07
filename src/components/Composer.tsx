"use client";

import { useEffect, useRef, useState } from "react";
import { Send, Square } from "lucide-react";
import { cn } from "@/lib/utils";

interface ComposerProps {
  onSend: (text: string) => void;
  onStop: () => void;
  busy: boolean;
  disabled?: boolean;
  placeholder?: string;
}

export function Composer({
  onSend,
  onStop,
  busy,
  disabled,
  placeholder,
}: ComposerProps) {
  const [value, setValue] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    ref.current.style.height = "0px";
    const next = Math.min(ref.current.scrollHeight, 240);
    ref.current.style.height = `${next}px`;
  }, [value]);

  useEffect(() => {
    if (!busy) ref.current?.focus();
  }, [busy]);

  const submit = () => {
    const text = value.trim();
    if (!text || busy) return;
    onSend(text);
    setValue("");
  };

  return (
    <div className="border-t border-border bg-background/90 backdrop-blur-sm">
      <div className="mx-auto w-full max-w-3xl p-3 sm:p-4">
        <div
          className={cn(
            "flex items-end gap-2 rounded-2xl border border-border bg-muted/40 p-2 shadow-sm transition focus-within:border-ring focus-within:bg-background",
            disabled && "opacity-60",
          )}
        >
          <textarea
            ref={ref}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
            rows={1}
            disabled={disabled}
            placeholder={placeholder ?? "Send a message…  (Shift + Enter for newline)"}
            className="aether-scroll min-h-[28px] flex-1 resize-none bg-transparent px-2 py-1.5 text-[15px] leading-relaxed outline-none placeholder:text-muted-foreground/70 disabled:cursor-not-allowed"
          />
          {busy ? (
            <button
              type="button"
              onClick={onStop}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-foreground text-background transition hover:opacity-90"
              aria-label="Stop generation"
              title="Stop generation"
            >
              <Square size={14} fill="currentColor" />
            </button>
          ) : (
            <button
              type="button"
              onClick={submit}
              disabled={!value.trim() || disabled}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-foreground text-background transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Send message"
              title="Send (Enter)"
            >
              <Send size={15} />
            </button>
          )}
        </div>
        <p className="mt-1.5 px-2 text-[11px] text-muted-foreground/70">
          Aether is privacy-first. Your API key and chats stay in your browser.
        </p>
      </div>
    </div>
  );
}
