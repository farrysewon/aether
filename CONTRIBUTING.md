# Contributing to Aether

Thanks for your interest in contributing! Aether is a small, focused project
and we want to keep it that way — every PR should be reviewable in a single
sitting.

## Getting started

```bash
git clone <your-fork-url> aether
cd aether
npm install
npm run dev
```

Open http://localhost:3000, click the gear icon in the bottom-left of the
sidebar, and configure a provider preset and API key.

## Project layout

```
src/
  app/
    layout.tsx          # Root layout, theme bootstrap, Geist font, metadata
    page.tsx            # Mounts <AppShell />
    globals.css         # Tailwind 4 + design tokens + prose styles
  components/
    AppShell.tsx        # Top-level orchestrator (sidebar + chat + settings)
    Sidebar.tsx         # Conversation list, theme toggle, settings entry
    ChatPanel.tsx       # Header + scrolling message list + composer
    Composer.tsx        # Auto-growing textarea + send / stop button
    Message.tsx         # User / assistant message bubble with reasoning UI
    Markdown.tsx        # react-markdown wrapper with copy-able code blocks
    SettingsDialog.tsx  # Provider preset / base URL / API key / system prompt
    EmptyState.tsx      # Welcome screen + suggested prompts
    ThemeProvider.tsx   # light / dark / system theme context
    ThemeToggle.tsx
  hooks/
    useChat.ts          # Conversation state machine + streaming pipeline
  lib/
    types.ts            # Shared types (Message, Conversation, Settings)
    presets.ts          # Built-in provider presets
    streaming.ts        # OpenAI-compatible /chat/completions client (SSE)
    storage.ts          # localStorage helpers
    utils.ts            # cn(), uid(), time formatting
```

## Coding style

- TypeScript everywhere — no `any`, no untyped escape hatches.
- Functional React components, no class components.
- Keep components small and props-driven; lift state into `useChat` when it
  needs to be shared.
- Tailwind 4 utility classes for styling. Design tokens live in
  `globals.css` under the `@theme inline` block.
- Run `npm run lint` and `npm run typecheck` before opening a PR.

## Adding a provider preset

1. Open `src/lib/presets.ts`.
2. Add a new entry to the `PRESETS` array with the provider's name, base URL,
   default model, and a list of common model identifiers.
3. (Optional) include a `signupUrl` so users can grab an API key in one click.
4. The Settings dialog will pick it up automatically.

## Reporting bugs

When opening an issue, please include:

- The provider you were targeting (Xiaomi MiMo, OpenAI, DeepSeek, …).
- The browser + OS.
- The console output from the request (Aether surfaces upstream error
  messages directly in the chat bubble — paste that text).

## Code of conduct

Be kind. Assume good faith. Disagreements are fine; personal attacks are not.
