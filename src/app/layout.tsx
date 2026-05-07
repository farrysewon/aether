import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/ThemeProvider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Aether — AI Chat Playground",
  description:
    "A modern, privacy-first AI chat playground for OpenAI-compatible APIs (Xiaomi MiMo, OpenAI, DeepSeek, Groq, Ollama, and more).",
  applicationName: "Aether",
  authors: [{ name: "Aether contributors" }],
  keywords: [
    "AI chat",
    "OpenAI",
    "Xiaomi MiMo",
    "DeepSeek",
    "Groq",
    "Ollama",
    "Next.js",
    "TypeScript",
    "playground",
  ],
  openGraph: {
    title: "Aether — AI Chat Playground",
    description:
      "A modern, privacy-first AI chat playground for any OpenAI-compatible API.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0c" },
  ],
};

const noFlashScript = `(() => {
  try {
    const t = JSON.parse(localStorage.getItem('aether:theme:v1')) || 'system';
    const dark = t === 'dark' || (t === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
    if (dark) document.documentElement.classList.add('dark');
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
  } catch {}
})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: noFlashScript }} />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      >
        <ThemeProvider>
          <div className="h-full">{children}</div>
        </ThemeProvider>
      </body>
    </html>
  );
}
