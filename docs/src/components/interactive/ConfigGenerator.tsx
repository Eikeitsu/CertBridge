"use client";

import { useState } from "react";
import { Check, Copy, Sliders } from "lucide-react";

interface ConfigGeneratorProps {
  locale?: "zh" | "en";
}

export function ConfigGenerator({ locale = "zh" }: ConfigGeneratorProps) {
  const isZh = locale === "zh";
  const [mountMode, setMountMode] = useState<"compatible" | "magic">("compatible");
  const [exp14, setExp14] = useState<"skip" | "auto">("skip");
  const [tmpfs, setTmpfs] = useState<"dev" | "mnt" | "short" | "legacy">("dev");
  const [hideAllow, setHideAllow] = useState(true);
  const [quietProp, setQuietProp] = useState(false);
  const [copied, setCopied] = useState(false);

  const confText = [
    `mount_mode=${mountMode}`,
    `experimental_14_system=${exp14}`,
    `tmpfs_style=${tmpfs}`,
    `hide_allow=${hideAllow ? 1 : 0}`,
    `quiet_prop=${quietProp ? 1 : 0}`,
  ].join("\n");

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(confText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  }

  return (
    <div className="not-prose my-5 rounded-2xl border border-fd-border bg-fd-card p-3.5 shadow-xs sm:my-6 sm:p-5">
      <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-fd-foreground">
        <Sliders className="h-4 w-4 text-fd-primary" />
        <span>{isZh ? "user.conf 配置生成器" : "Interactive user.conf generator"}</span>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3 text-xs">
          <label className="flex items-center justify-between gap-2">
            <span className="font-medium text-fd-foreground">mount_mode</span>
            <select
              value={mountMode}
              onChange={(e) => setMountMode(e.target.value as "compatible" | "magic")}
              className="rounded-md border border-fd-border bg-fd-background px-2 py-1 text-fd-foreground"
            >
              <option value="compatible">compatible</option>
              <option value="magic">magic</option>
            </select>
          </label>

          <label className="flex items-center justify-between gap-2">
            <span className="font-medium text-fd-foreground">experimental_14_system</span>
            <select
              value={exp14}
              onChange={(e) => setExp14(e.target.value as "skip" | "auto")}
              className="rounded-md border border-fd-border bg-fd-background px-2 py-1 text-fd-foreground"
            >
              <option value="skip">skip</option>
              <option value="auto">auto</option>
            </select>
          </label>

          <label className="flex items-center justify-between gap-2">
            <span className="font-medium text-fd-foreground">tmpfs_style</span>
            <select
              value={tmpfs}
              onChange={(e) =>
                setTmpfs(e.target.value as "dev" | "mnt" | "short" | "legacy")
              }
              className="rounded-md border border-fd-border bg-fd-background px-2 py-1 text-fd-foreground"
            >
              <option value="dev">dev (/dev/.fs*)</option>
              <option value="mnt">mnt (/mnt/.ca*)</option>
              <option value="short">short</option>
              <option value="legacy">legacy</option>
            </select>
          </label>

          <label className="flex items-center justify-between gap-2">
            <span className="font-medium text-fd-foreground">hide_allow</span>
            <input
              type="checkbox"
              checked={hideAllow}
              onChange={(e) => setHideAllow(e.target.checked)}
              className="h-4 w-4 accent-fd-primary"
            />
          </label>

          <label className="flex items-center justify-between gap-2">
            <span className="font-medium text-fd-foreground">quiet_prop</span>
            <input
              type="checkbox"
              checked={quietProp}
              onChange={(e) => setQuietProp(e.target.checked)}
              className="h-4 w-4 accent-fd-primary"
            />
          </label>
        </div>

        <div className="flex flex-col rounded-xl border border-fd-border bg-fd-secondary/40 p-3.5">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[11px] font-medium text-fd-muted-foreground">
              /data/adb/certbridge/user.conf
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded-md border border-fd-border bg-fd-card px-2 py-0.5 text-[11px] font-medium text-fd-foreground transition hover:bg-fd-accent"
            >
              {copied ? (
                <Check className="h-3 w-3 text-emerald-500" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
              <span>
                {copied ? (isZh ? "已复制" : "Copied") : isZh ? "复制" : "Copy"}
              </span>
            </button>
          </div>
          <pre className="flex-1 overflow-x-auto text-xs leading-relaxed text-fd-foreground">
            <code>{confText}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
