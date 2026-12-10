"use client";

import { useState } from "react";
import { basePath } from "@/lib/layout.shared";

interface WebuiPreviewerProps {
  locale?: "zh" | "en";
}

export function WebuiPreviewer({ locale = "zh" }: WebuiPreviewerProps) {
  const isZh = locale === "zh";
  const [tab, setTab] = useState(0);

  const screens = isZh
    ? [
        {
          label: "首页",
          src: `${basePath}/screenshots/webui-overview.svg`,
          desc: "大状态总览、证书计数与一键刷新复核",
        },
        {
          label: "证书",
          src: `${basePath}/screenshots/webui-certs.svg`,
          desc: "内置源开关、一键预设导入与免重启热挂载",
        },
        {
          label: "日志",
          src: `${basePath}/screenshots/webui-log.svg`,
          desc: "install.log 与 runtime.log 双日志过滤与搜索",
        },
        {
          label: "隐藏",
          src: `${basePath}/screenshots/webui-hide.svg`,
          desc: "隐藏助手实况、umount 登记与 Zygisk 过滤名单",
        },
        {
          label: "更多",
          src: `${basePath}/screenshots/webui-more.svg`,
          desc: "三套界面主题、挂载模式与正式 / CI 更新通道",
        },
      ]
    : [
        {
          label: "Home",
          src: `${basePath}/screenshots/webui-overview.svg`,
          desc: "Trust status overview, certificate counts, and Refresh & verify",
        },
        {
          label: "Certificates",
          src: `${basePath}/screenshots/webui-certs.svg`,
          desc: "Built-in sources, one-tap presets, and no-reboot hot mount",
        },
        {
          label: "Log",
          src: `${basePath}/screenshots/webui-log.svg`,
          desc: "Merged install.log & runtime.log with level filters and search",
        },
        {
          label: "Hide",
          src: `${basePath}/screenshots/webui-hide.svg`,
          desc: "Live hide assistants, umount paths, and Zygisk filter lists",
        },
        {
          label: "More",
          src: `${basePath}/screenshots/webui-more.svg`,
          desc: "Three theme styles, mount modes, and Stable / CI channels",
        },
      ];

  const current = screens[tab];

  return (
    <div className="not-prose my-6 rounded-2xl border border-fd-border bg-fd-card p-5 shadow-xs">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold text-fd-foreground">
          {isZh ? "WebUI 交互预览" : "Interactive WebUI preview"}
        </span>
        <div className="flex flex-wrap gap-1.5">
          {screens.map((item, idx) => (
            <button
              key={item.label}
              type="button"
              onClick={() => setTab(idx)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                idx === tab
                  ? "border-fd-primary bg-fd-primary text-fd-primary-foreground"
                  : "border-fd-border bg-fd-secondary/50 text-fd-foreground hover:bg-fd-accent"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-sm overflow-hidden rounded-[2rem] border-4 border-fd-border bg-fd-background p-2 shadow-lg">
        <div className="mx-auto mb-2 h-1.5 w-16 rounded-full bg-fd-muted" />
        <img
          src={current.src}
          alt={current.label}
          className="w-full rounded-[1.4rem] border border-fd-border/60"
        />
      </div>

      <p className="mt-3 text-center text-xs text-fd-muted-foreground">{current.desc}</p>
    </div>
  );
}
