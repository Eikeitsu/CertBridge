"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight } from "lucide-react";

interface TroubleshooterProps {
  locale?: "zh" | "en";
}

export function Troubleshooter({ locale = "zh" }: TroubleshooterProps) {
  const isZh = locale === "zh";
  const [selected, setSelected] = useState(0);

  const cases = isZh
    ? [
        {
          symptom: "抓包软件提示「根证书未安装」",
          cause:
            "通常是对抓包软件本身开启了 Root 的「卸载模块 / DenyList umount / 排除修改」，或未重启。",
          fix: "在 Root 管理器中关闭 Reqable / ProxyPin 的卸载模块，强停后重新打开；若刚刷入或改过开关，请先重启一次。",
          href: "/guide/hide",
          linkText: "查看挂载隐藏红线",
        },
        {
          symptom: "证书显示已安装，但个别 App 仍断网",
          cause:
            "目标 App 启用了 SSL Pinning（证书锁定）或自研 TLS 校验（银行、支付类尤为常见），单靠系统 CA 无法绕过。",
          fix: "确认 WebUI 指纹与抓包软件一致且未对目标 App 开卸载；随后安装 LSPosed 解钉模块并仅勾选目标 App。",
          href: "/guide/lsposed",
          linkText: "查看 LSPosed 与解钉",
        },
        {
          symptom: "Reqable 列表里全是「未知应用」",
          cause:
            "新版 Reqable 将增强模式列入 VIP，未开通时流量归属常显示为未知应用，与证书桥无关。",
          fix: "可在社区寻找归属解锁辅助模块，或使用 Reqable 增强模式。",
          href: "/guide/lsposed#coolapk-helpers",
          linkText: "查看酷安社区辅助",
        },
        {
          symptom: "刷完后大面积 App 断网",
          cause:
            "使用了轻量 Magic 模式，部分管理器将 system/etc/security/cacerts/ 整目录替换，遮蔽了原系统 CA。",
          fix: "立即在 WebUI「更多 → 挂载与注入」切回「完整兼容（compatible）」模式并重启。",
          href: "/reference/config",
          linkText: "查看挂载模式说明",
        },
      ]
    : [
        {
          symptom: 'Capture tool says "root certificate not installed"',
          cause:
            "Unmount module / DenyList umount / Exclude modifications is enabled for the capture tool, or you have not rebooted yet.",
          fix: "Turn off unmount for Reqable / ProxyPin in your root manager, force-stop and reopen it. Reboot if you just flashed or toggled a switch.",
          href: "/en/guide/hide",
          linkText: "Read mount-hiding rules",
        },
        {
          symptom: "CA is active, but a specific app still loses network",
          cause:
            "The target app uses SSL pinning or a custom TLS stack (very common in banking/payment apps). A system CA alone cannot bypass it.",
          fix: "Verify fingerprints match and unmount is off for the target app, then use an LSPosed unpinning module scoped only to that app.",
          href: "/en/guide/lsposed",
          linkText: "LSPosed & unpinning",
        },
        {
          symptom: 'Reqable only shows "Unknown app"',
          cause:
            'Newer Reqable puts Enhanced mode behind VIP. Without it, traffic attribution shows "Unknown app". This is unrelated to CertBridge.',
          fix: "Use Reqable Enhanced mode or check the community attribution helper module.",
          href: "/en/guide/lsposed#coolapk-helpers",
          linkText: "Community helpers",
        },
        {
          symptom: "Widespread TLS failures after flashing",
          cause:
            "Lite Magic mode replaced the whole system/etc/security/cacerts/ directory on your manager, hiding stock system CAs.",
          fix: "Switch back to Full compatibility (compatible) immediately in WebUI More → Mount & inject, then reboot.",
          href: "/en/reference/config",
          linkText: "Mount modes reference",
        },
      ];

  const active = cases[selected];

  return (
    <div className="not-prose my-6 rounded-2xl border border-fd-border bg-fd-card p-5 shadow-xs">
      <div className="mb-3 text-sm font-semibold text-fd-foreground">
        {isZh ? "快速症状诊断器" : "Quick symptom troubleshooter"}
      </div>
      <div className="flex flex-wrap gap-2">
        {cases.map((item, idx) => (
          <button
            key={item.symptom}
            type="button"
            onClick={() => setSelected(idx)}
            className={`rounded-lg border px-3 py-1.5 text-left text-xs font-medium transition ${
              idx === selected
                ? "border-fd-primary bg-fd-primary text-fd-primary-foreground"
                : "border-fd-border bg-fd-secondary/50 text-fd-foreground hover:bg-fd-accent"
            }`}
          >
            {item.symptom}
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-xl border border-fd-border/70 bg-fd-secondary/30 p-4">
        <div className="flex items-start gap-2 text-xs text-fd-muted-foreground">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
          <div>
            <p className="font-medium text-fd-foreground">
              {isZh ? "常见原因：" : "Likely cause: "}
              <span className="font-normal text-fd-muted-foreground">{active.cause}</span>
            </p>
            <p className="mt-1.5 font-medium text-fd-foreground">
              {isZh ? "建议处理：" : "Recommended fix: "}
              <span className="font-normal text-fd-muted-foreground">{active.fix}</span>
            </p>
          </div>
        </div>
        <Link
          href={active.href}
          className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-fd-primary hover:underline"
        >
          <span>{active.linkText}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
