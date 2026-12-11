"use client";

import { useState } from "react";
import { Cpu, Layers, Link2, ShieldCheck } from "lucide-react";

interface BootPipelineProps {
  locale?: "zh" | "en";
}

export function BootPipeline({ locale = "zh" }: BootPipelineProps) {
  const isZh = locale === "zh";
  const [active, setActive] = useState(0);

  const stages = isZh
    ? [
        {
          icon: Cpu,
          tag: "阶段 1",
          title: "post-fs-data 读取基线",
          summary: "读取系统 / Conscrypt APEX 实时未挂载的原始 CA，绝不修改系统分区。",
        },
        {
          icon: Layers,
          tag: "阶段 2",
          title: "tmpfs 合并校验",
          summary:
            "与已启用的抓包 CA 合并至短路径 tmpfs（/dev/.fs*），校验数量、完整性与 SELinux 上下文。",
        },
        {
          icon: Link2,
          tag: "阶段 3",
          title: "bind 挂载到信任库",
          summary:
            "绑定挂载到系统 / APEX cacerts 并拆除临时 staging；任一步失败即中止，保持原库完好。",
        },
        {
          icon: ShieldCheck,
          tag: "阶段 4",
          title: "service.sh 隔离与隐藏",
          summary:
            "开机后将 APEX 从 init 拆走仅留 zygote 侧，按需自动登记 ksud / SuSFS / NoHello / FolkPatch umount。",
        },
      ]
    : [
        {
          icon: Cpu,
          tag: "Stage 1",
          title: "post-fs-data baseline",
          summary:
            "Reads live unmounted system / Conscrypt APEX CAs without ever modifying system partitions.",
        },
        {
          icon: Layers,
          tag: "Stage 2",
          title: "tmpfs merge & verify",
          summary:
            "Merges enabled capture CAs into a short-path tmpfs (/dev/.fs*), verifying count, integrity, and SELinux context.",
        },
        {
          icon: Link2,
          tag: "Stage 3",
          title: "bind mount trust store",
          summary:
            "Bind-mounts onto system / APEX cacerts and removes staging; any failed check aborts safely.",
        },
        {
          icon: ShieldCheck,
          tag: "Stage 4",
          title: "service.sh isolate & hide",
          summary:
            "Detaches APEX from init (keeping zygote private) and registers ksud / SuSFS / NoHello / FolkPatch umount.",
        },
      ];

  return (
    <div className="not-prose my-5 rounded-2xl border border-fd-border bg-fd-card/80 p-3.5 shadow-xs sm:my-6 sm:p-5">
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 sm:mb-4">
        <span className="text-xs font-semibold text-fd-foreground sm:text-sm">
          {isZh
            ? "开机注入流水线（点击节点查看详情）"
            : "Boot-time injection pipeline (click a stage)"}
        </span>
        <span className="inline-flex items-center gap-1.5 text-[11px] text-fd-muted-foreground sm:text-xs">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
          {isZh ? "零系统分区修改" : "Zero system partition writes"}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
        {stages.map((stage, idx) => {
          const Icon = stage.icon;
          const isSelected = idx === active;
          return (
            <button
              key={stage.title}
              type="button"
              onClick={() => setActive(idx)}
              className={`flex flex-col rounded-xl border p-3.5 text-left transition ${
                isSelected
                  ? "border-fd-primary bg-fd-primary/10 shadow-xs"
                  : "border-fd-border bg-fd-secondary/30 hover:border-fd-primary/40 hover:bg-fd-secondary/60"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-fd-primary">
                  {stage.tag}
                </span>
                <Icon className="h-4 w-4 text-fd-primary" />
              </div>
              <div className="mt-1.5 text-xs font-semibold text-fd-foreground">
                {stage.title}
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-3 rounded-xl border border-fd-border/70 bg-fd-secondary/30 px-4 py-3 text-xs leading-relaxed text-fd-muted-foreground">
        <strong className="text-fd-foreground">{stages[active].title}：</strong>
        {stages[active].summary}
      </div>
    </div>
  );
}
