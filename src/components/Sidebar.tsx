"use client";

import { useState } from "react";
import {
  Github,
  MoreHorizontal,
  Pencil,
  Plus,
  Settings as SettingsIcon,
  Trash2,
  Sparkles,
  X,
} from "lucide-react";
import type { Conversation } from "@/lib/types";
import { cn, formatRelative } from "@/lib/utils";
import { ThemeToggle } from "./ThemeToggle";

interface SidebarProps {
  conversations: Conversation[];
  activeId: string | null;
  open: boolean;
  onClose: () => void;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
  onRename: (id: string, title: string) => void;
  onOpenSettings: () => void;
  modelLabel: string;
  presetLabel: string;
}

export function Sidebar({
  conversations,
  activeId,
  open,
  onClose,
  onSelect,
  onNew,
  onDelete,
  onRename,
  onOpenSettings,
  modelLabel,
  presetLabel,
}: SidebarProps) {
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");

  return (
    <>
      <div
        className={cn(
          "fixed inset-0 z-30 bg-black/50 backdrop-blur-sm transition-opacity md:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={onClose}
      />
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-border bg-background transition-transform md:static md:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0",
        )}
      >
        <div className="flex h-14 shrink-0 items-center gap-2 border-b border-border px-4">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-gradient-to-br from-blue-500 to-purple-500 text-white shadow-sm">
            <Sparkles size={14} />
          </div>
          <div className="flex flex-1 flex-col leading-none">
            <span className="text-sm font-semibold">Aether</span>
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
              AI Playground
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="ml-auto rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground md:hidden"
            aria-label="Close sidebar"
          >
            <X size={16} />
          </button>
        </div>

        <div className="px-3 pt-3">
          <button
            type="button"
            onClick={onNew}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2 text-sm font-medium transition hover:bg-muted"
          >
            <Plus size={15} />
            New chat
          </button>
        </div>

        <div className="aether-scroll mt-3 flex-1 overflow-y-auto px-2 pb-2">
          {conversations.length === 0 ? (
            <p className="px-3 py-4 text-center text-xs text-muted-foreground">
              No conversations yet.
            </p>
          ) : (
            <ul className="space-y-0.5">
              {conversations.map((c) => {
                const active = c.id === activeId;
                const renaming = renamingId === c.id;
                return (
                  <li key={c.id}>
                    <div
                      className={cn(
                        "group relative flex items-center gap-2 rounded-md px-2 py-2 text-sm",
                        active
                          ? "bg-muted text-foreground"
                          : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                      )}
                    >
                      {renaming ? (
                        <input
                          autoFocus
                          value={renameValue}
                          onChange={(e) => setRenameValue(e.target.value)}
                          onBlur={() => {
                            const t = renameValue.trim();
                            if (t) onRename(c.id, t);
                            setRenamingId(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.currentTarget.blur();
                            } else if (e.key === "Escape") {
                              setRenamingId(null);
                            }
                          }}
                          className="flex-1 rounded border border-border bg-background px-1 py-0.5 text-sm outline-none focus:border-ring"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => onSelect(c.id)}
                          className="flex flex-1 items-center justify-between gap-2 truncate text-left"
                        >
                          <span className="truncate">{c.title}</span>
                          <span className="shrink-0 text-[10px] text-muted-foreground/70">
                            {formatRelative(c.updatedAt)}
                          </span>
                        </button>
                      )}
                      {!renaming && (
                        <div className="relative">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setMenuFor(menuFor === c.id ? null : c.id);
                            }}
                            className="rounded p-1 text-muted-foreground opacity-0 transition group-hover:opacity-100 hover:bg-muted hover:text-foreground"
                            aria-label="Conversation options"
                          >
                            <MoreHorizontal size={14} />
                          </button>
                          {menuFor === c.id && (
                            <div
                              className="absolute right-0 top-full z-10 mt-1 w-36 overflow-hidden rounded-md border border-border bg-background shadow-lg"
                              onMouseLeave={() => setMenuFor(null)}
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  setRenameValue(c.title);
                                  setRenamingId(c.id);
                                  setMenuFor(null);
                                }}
                                className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs hover:bg-muted"
                              >
                                <Pencil size={12} /> Rename
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onDelete(c.id);
                                  setMenuFor(null);
                                }}
                                className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs text-red-500 hover:bg-muted"
                              >
                                <Trash2 size={12} /> Delete
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="shrink-0 border-t border-border px-3 py-3">
          <button
            type="button"
            onClick={onOpenSettings}
            className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <SettingsIcon size={15} />
            <div className="flex flex-1 flex-col leading-tight">
              <span className="text-xs font-medium">{presetLabel}</span>
              <span className="truncate text-[10px] text-muted-foreground/70">
                {modelLabel}
              </span>
            </div>
          </button>
          <div className="mt-2 flex items-center gap-1">
            <ThemeToggle />
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="ml-auto flex items-center gap-1 rounded-md px-2 py-1 text-[11px] text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label="GitHub repository"
            >
              <Github size={13} />
              <span>Star</span>
            </a>
          </div>
        </div>
      </aside>
    </>
  );
}
