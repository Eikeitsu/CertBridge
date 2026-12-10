"use client";

import { useState } from "react";
import { Download, CheckCircle2 } from "lucide-react";

type Arch = "arm64" | "arm32" | "x86" | "x64" | "lite";

interface PackagePickerProps {
  locale?: "zh" | "en";
}

const RELEASES_URL = "https://github.com/Eikeitsu/CertBridge/releases";

export function PackagePicker({ locale = "zh" }: PackagePickerProps) {
  const isZh = locale === "zh";
  const [arch, setArch] = useState<Arch>("arm64");

  const options: { id: Arch; label: string; file: string; note: string }[] = isZh
    ? [
        {
          id: "arm64",
          label: "现代真机（ARM64，推荐）",
          file: "CertBridge_v*_arm64.zip",
          note: "含 arm64 OpenSSL 与对应 Zygisk 组件；在线更新默认指向此包。",
        },
        {
          id: "lite",
          label: "极小体积（Lite 版）",
          file: "CertBridge_v*_lite.zip",
          note: "内置约 8KB cbx509 dex，不含 OpenSSL；部分 Recovery 环境下扫描 App 证书可能受限。",
        },
        {
          id: "arm32",
          label: "32 位老旧手机（ARM32）",
          file: "CertBridge_v*_arm32.zip",
          note: "含 armeabi-v7a OpenSSL，适用于 32 位 ARM 设备。",
        },
        {
          id: "x64",
          label: "64 位模拟器（x86_64）",
          file: "CertBridge_v*_x64.zip",
          note: "含 x86_64 OpenSSL，适用于绝大多数电脑安卓模拟器。",
        },
        {
          id: "x86",
          label: "32 位模拟器（x86）",
          file: "CertBridge_v*_x86.zip",
          note: "含 x86 OpenSSL，适用于 32 位 x86 模拟器。",
        },
      ]
    : [
        {
          id: "arm64",
          label: "Modern phone (ARM64, recommended)",
          file: "CertBridge_v*_arm64.zip",
          note: "Includes arm64 OpenSSL and matching Zygisk components. Default for online updates.",
        },
        {
          id: "lite",
          label: "Smallest size (Lite)",
          file: "CertBridge_v*_lite.zip",
          note: "Built-in ~8 KB cbx509 dex without OpenSSL. App-cert scanning may be limited in some Recoveries.",
        },
        {
          id: "arm32",
          label: "32-bit ARM device",
          file: "CertBridge_v*_arm32.zip",
          note: "Includes armeabi-v7a OpenSSL for 32-bit ARM devices.",
        },
        {
          id: "x64",
          label: "64-bit emulator (x86_64)",
          file: "CertBridge_v*_x64.zip",
          note: "Includes x86_64 OpenSSL for most desktop Android emulators.",
        },
        {
          id: "x86",
          label: "32-bit emulator (x86)",
          file: "CertBridge_v*_x86.zip",
          note: "Includes x86 OpenSSL for 32-bit x86 emulators.",
        },
      ];

  const current = options.find((o) => o.id === arch) ?? options[0];

  return (
    <div className="not-prose my-6 rounded-2xl border border-fd-border bg-fd-card p-5 shadow-xs">
      <div className="mb-3 text-sm font-semibold text-fd-foreground">
        {isZh ? "快速选包助手" : "Quick package selector"}
      </div>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const active = opt.id === arch;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setArch(opt.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                active
                  ? "border-fd-primary bg-fd-primary text-fd-primary-foreground"
                  : "border-fd-border bg-fd-secondary/50 text-fd-foreground hover:bg-fd-accent"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-col justify-between gap-3 rounded-xl border border-fd-border/70 bg-fd-secondary/30 p-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-fd-foreground">
            <CheckCircle2 className="h-4 w-4 text-fd-primary" />
            <code className="rounded bg-fd-muted px-1.5 py-0.5 text-xs">
              {current.file}
            </code>
          </div>
          <p className="mt-1 text-xs text-fd-muted-foreground">{current.note}</p>
        </div>
        <a
          href={RELEASES_URL}
          target="_blank"
          rel="noreferrer"
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-fd-primary px-3.5 py-2 text-xs font-semibold text-fd-primary-foreground transition hover:opacity-90"
        >
          <Download className="h-3.5 w-3.5" />
          <span>{isZh ? "前往 Releases 下载" : "Download on Releases"}</span>
        </a>
      </div>
    </div>
  );
}
