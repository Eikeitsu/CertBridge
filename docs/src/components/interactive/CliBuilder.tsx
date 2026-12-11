"use client";

import { useState } from "react";
import { Check, Copy, Terminal } from "lucide-react";

interface CliBuilderProps {
  locale?: "zh" | "en";
}

const CB = "/data/adb/certbridge/cb";

export function CliBuilder({ locale = "zh" }: CliBuilderProps) {
  const isZh = locale === "zh";
  const [action, setAction] = useState<
    "status" | "mount" | "hot" | "hide" | "preset" | "lang"
  >("status");
  const [sub, setSub] = useState("compatible");
  const [copied, setCopied] = useState(false);

  const actions = isZh
    ? [
        { id: "status", label: "实时复核状态" },
        { id: "mount", label: "切换挂载模式" },
        { id: "hot", label: "免重启热挂载" },
        { id: "hide", label: "隐藏协助" },
        { id: "preset", label: "导入抓包预设" },
        { id: "lang", label: "切换语言" },
      ]
    : [
        { id: "status", label: "Live status" },
        { id: "mount", label: "Mount mode" },
        { id: "hot", label: "Hot mount" },
        { id: "hide", label: "Hide assist" },
        { id: "preset", label: "Import preset" },
        { id: "lang", label: "UI language" },
      ];

  const subOptions: Record<string, { value: string; label: string }[]> = {
    status: [
      { value: "--live", label: isZh ? "实时复核 (--live)" : "Live verify (--live)" },
      { value: "--quick", label: isZh ? "快速读取 (--quick)" : "Quick cache (--quick)" },
    ],
    mount: [
      { value: "compatible", label: isZh ? "完整兼容 (compatible)" : "Compatible" },
      { value: "magic", label: isZh ? "轻量 Magic (magic)" : "Lite Magic" },
    ],
    hot: [
      { value: "hm user", label: isZh ? "挂载用户库 (hm user)" : "User store (hm user)" },
      { value: "hm sd", label: isZh ? "挂载共享存储 (hm sd)" : "Shared storage (hm sd)" },
      { value: "hm all", label: isZh ? "全部合并 (hm all)" : "All (hm all)" },
      { value: "hu", label: isZh ? "无痕卸载 (hu)" : "Clean unmount (hu)" },
    ],
    hide: [
      { value: "hide 1", label: isZh ? "开启隐藏协助 (hide 1)" : "Enable (hide 1)" },
      { value: "hide 0", label: isZh ? "关闭并清理 (hide 0)" : "Disable (hide 0)" },
      { value: "hr", label: isZh ? "立刻重登记 (hr)" : "Re-register now (hr)" },
    ],
    preset: [
      { value: "httpglass", label: "HTTPGlass" },
      { value: "vnet", label: "VNET" },
      { value: "pcapdroid", label: "PCAPdroid" },
      { value: "httpcanary", label: "HttpCanary" },
      { value: "adguard", label: "AdGuard" },
    ],
    lang: [
      { value: "system", label: isZh ? "跟随系统 (system)" : "Follow system" },
      { value: "zh-CN", label: "简体中文 (zh-CN)" },
      { value: "en", label: "English (en)" },
    ],
  };

  const validSub = subOptions[action].some((o) => o.value === sub)
    ? sub
    : subOptions[action][0].value;

  const command =
    action === "status"
      ? `${CB} status ${validSub}`
      : action === "mount"
        ? `${CB} set mount_mode ${validSub}`
        : action === "hot" || action === "hide"
          ? `${CB} ${validSub}`
          : action === "preset"
            ? `${CB} import_app_preset ${validSub}`
            : `${CB} set_ui_lang ${validSub}`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  }

  return (
    <div className="not-prose my-5 rounded-2xl border border-fd-border bg-fd-card p-3.5 shadow-xs sm:my-6 sm:p-5">
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-fd-foreground">
        <Terminal className="h-4 w-4 text-fd-primary" />
        <span>{isZh ? "CLI 命令生成器" : "Interactive CLI command builder"}</span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {actions.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              const next = item.id as typeof action;
              setAction(next);
              setSub(subOptions[next][0].value);
            }}
            className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
              action === item.id
                ? "border-fd-primary bg-fd-primary text-fd-primary-foreground"
                : "border-fd-border bg-fd-secondary/50 text-fd-foreground hover:bg-fd-accent"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {subOptions[action].map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => setSub(opt.value)}
            className={`rounded-md border px-2.5 py-1 text-xs transition ${
              validSub === opt.value
                ? "border-fd-primary/70 bg-fd-primary/15 font-medium text-fd-primary"
                : "border-fd-border/70 bg-fd-background text-fd-muted-foreground hover:text-fd-foreground"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-fd-border bg-fd-secondary/40 px-3.5 py-2.5">
        <code className="overflow-x-auto text-xs font-medium text-fd-foreground">
          {command}
        </code>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex shrink-0 items-center gap-1 rounded-md border border-fd-border bg-fd-card px-2.5 py-1 text-xs font-medium text-fd-foreground transition hover:bg-fd-accent"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-emerald-500" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
          <span>{copied ? (isZh ? "已复制" : "Copied") : isZh ? "复制" : "Copy"}</span>
        </button>
      </div>
    </div>
  );
}
