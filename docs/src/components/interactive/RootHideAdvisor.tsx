"use client";

import { useState } from "react";
import { Shield } from "lucide-react";

interface RootHideAdvisorProps {
  locale?: "zh" | "en";
}

export function RootHideAdvisor({ locale = "zh" }: RootHideAdvisorProps) {
  const isZh = locale === "zh";
  const [root, setRoot] = useState<"ksu" | "folkpatch" | "apatch" | "magisk">("ksu");

  const items = isZh
    ? {
        ksu: {
          label: "KernelSU 系（含 SukiSU / FinaSU / BakaSU）",
          channel: "ksud 内核 umount 表（可选叠加 SuSFS）",
          steps: [
            "在管理器中确认开启「内核级卸载（kernel_umount）」，并仅对风控 App 开「卸载模块」。",
            "在证书桥 WebUI「隐藏」页开启 hide_allow，模块自动写入内核 umount 表并完成 APEX 隔离。",
            "切勿对抓包软件与被抓包目标开启卸载模块。",
          ],
        },
        folkpatch: {
          label: "FolkPatch（新版）",
          channel: "apd mount-cleanup save → /data/adb/ap/UmountPATH",
          steps: [
            "在 FolkPatch 设置中开启「挂载清理（Mount Cleanup / Umount 服务）」。",
            "在证书桥 WebUI「隐藏」页开启 hide_allow，模块自动通过 CLI 写入纯路径到 UmountPATH。",
            "关闭开关或卸载模块时，只移除本模块登记的路径，保留你手动添加的其它路径。",
          ],
        },
        apatch: {
          label: "官方 APatch / Aster",
          channel: "NeoZygisk / ReZygisk / ZygiskNext + NoHello",
          steps: [
            "官方 APatch 与 Aster 无内核侧 umount 列表，需安装 Zygisk + NoHello。",
            "在管理器中仅对风控 App 开启「排除修改」，勿对抓包链路开启。",
            "开启 hide_allow 后，证书桥自动写入 /data/adb/nohello/umount 的 point 规则。",
          ],
        },
        magisk: {
          label: "Magisk（官方 / Alpha / Kitsune）",
          channel: "ZygiskNext / ReZygisk / NeoZygisk + NoHello",
          steps: [
            "Magisk 无官方路径级 umount CLI，仅靠内置 DenyList 无法卸掉脚本注入的 cacerts 挂载。",
            "搭配 NoHello（或 Shamiko），仅将风控 App 列入排除列表。",
            "开启 hide_allow 后，模块自动写入 NoHello point 规则并生成 umount_persist 标记。",
          ],
        },
      }
    : {
        ksu: {
          label: "KernelSU family (SukiSU / FinaSU / BakaSU)",
          channel: "ksud kernel umount table (optional SuSFS)",
          steps: [
            'Enable kernel-level umount in your manager, and turn on "Unmount module" only for risk-control apps.',
            "Turn on hide_allow on the WebUI Hide page; CertBridge writes directly to the kernel umount table and isolates APEX.",
            "Never enable unmount for the capture tool or captured target apps.",
          ],
        },
        folkpatch: {
          label: "FolkPatch (latest)",
          channel: "apd mount-cleanup save → /data/adb/ap/UmountPATH",
          steps: [
            "Enable Mount Cleanup / Umount service in FolkPatch settings.",
            "Turn on hide_allow on the WebUI Hide page; CertBridge writes plain paths via CLI to UmountPATH.",
            "Turning off hide_allow or uninstalling removes only module-managed paths.",
          ],
        },
        apatch: {
          label: "Official APatch / Aster",
          channel: "NeoZygisk / ReZygisk / ZygiskNext + NoHello",
          steps: [
            "Official APatch and Aster have no kernel-side umount list; install Zygisk + NoHello.",
            'Enable "Exclude modifications" only for risk-control apps, never for the capture chain.',
            "With hide_allow on, CertBridge writes managed point rules to /data/adb/nohello/umount.",
          ],
        },
        magisk: {
          label: "Magisk (Official / Alpha / Kitsune)",
          channel: "ZygiskNext / ReZygisk / NeoZygisk + NoHello",
          steps: [
            "Magisk has no official path-level umount CLI; DenyList alone cannot unmount script-injected cacerts.",
            "Pair with NoHello (or Shamiko) and add only risk-control apps to the exclude list.",
            "With hide_allow on, CertBridge writes NoHello point rules and creates the umount_persist marker.",
          ],
        },
      };

  const current = items[root];

  return (
    <div className="not-prose my-6 rounded-2xl border border-fd-border bg-fd-card p-5 shadow-xs">
      <div className="mb-3 text-sm font-semibold text-fd-foreground">
        {isZh ? "按你的 Root 方案查看隐藏通道" : "Check hide channels for your Root"}
      </div>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(items) as Array<keyof typeof items>).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setRoot(key)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              root === key
                ? "border-fd-primary bg-fd-primary text-fd-primary-foreground"
                : "border-fd-border bg-fd-secondary/50 text-fd-foreground hover:bg-fd-accent"
            }`}
          >
            {items[key].label}
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-xl border border-fd-border/70 bg-fd-secondary/30 p-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-fd-primary">
          <Shield className="h-4 w-4" />
          <span>
            {isZh ? "自动登记通道：" : "Auto-register channel: "}
            {current.channel}
          </span>
        </div>
        <ol className="mt-2.5 list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-fd-muted-foreground">
          {current.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </div>
    </div>
  );
}
