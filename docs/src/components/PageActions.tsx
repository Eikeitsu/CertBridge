"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, Sparkles } from "lucide-react";

interface PageActionsProps {
  markdown: string;
  githubUrl: string;
  pageUrl: string;
  locale: "zh" | "en";
}

export function PageActions({ markdown, githubUrl, pageUrl, locale }: PageActionsProps) {
  const [copied, setCopied] = useState(false);
  const isZh = locale === "zh";

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  }

  const aiPrompt = encodeURIComponent(
    isZh
      ? `请阅读这篇 CertBridge（证书桥）文档并帮我解答问题：${pageUrl}`
      : `Read this CertBridge documentation page and help me with questions: ${pageUrl}`,
  );

  return (
    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 rounded-lg border border-fd-border bg-fd-secondary/60 px-2 py-1 text-[11px] font-medium text-fd-muted-foreground transition hover:bg-fd-accent hover:text-fd-accent-foreground sm:px-2.5 sm:text-xs"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-emerald-500" />
            <span>{isZh ? "已复制 Markdown" : "Copied Markdown"}</span>
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" />
            <span>{isZh ? "复制 Markdown" : "Copy Markdown"}</span>
          </>
        )}
      </button>

      <a
        href={githubUrl}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1.5 rounded-lg border border-fd-border bg-fd-secondary/60 px-2.5 py-1 text-xs font-medium text-fd-muted-foreground transition hover:bg-fd-accent hover:text-fd-accent-foreground"
      >
        <ExternalLink className="h-3.5 w-3.5" />
        <span>{isZh ? "GitHub 源码" : "View on GitHub"}</span>
      </a>

      <a
        href={`https://chatgpt.com/?q=${aiPrompt}`}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1.5 rounded-lg border border-fd-border bg-fd-secondary/60 px-2.5 py-1 text-xs font-medium text-fd-muted-foreground transition hover:bg-fd-accent hover:text-fd-accent-foreground"
      >
        <Sparkles className="h-3.5 w-3.5 text-fd-primary" />
        <span>{isZh ? "向 AI 提问" : "Ask AI"}</span>
      </a>
    </div>
  );
}
