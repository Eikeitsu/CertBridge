import Link from "next/link";
import {
  ShieldCheck,
  Wrench,
  EyeOff,
  LayoutDashboard,
  ArrowRight,
  Download,
} from "lucide-react";
import { basePath } from "@/lib/layout.shared";
import { SpotlightCard } from "@/components/SpotlightCard";
import { BootPipeline } from "@/components/interactive/BootPipeline";

interface HomePageProps {
  locale: "zh" | "en";
}

export function HomePage({ locale }: HomePageProps) {
  const isZh = locale === "zh";

  const features = isZh
    ? [
        {
          icon: ShieldCheck,
          title: "开机自动注入系统信任",
          description:
            "每次开机合并系统与抓包 CA 并绑定挂载到系统信任库，不修改系统分区；校验失败自动跳过，不影响原库。",
          href: "/guide/quickstart",
          cta: "快速上手",
        },
        {
          icon: Wrench,
          title: "抓包工具开箱即用",
          description:
            "Reqable、ProxyPin 自动同步；HTTPGlass、VNET、PCAPdroid、HttpCanary、AdGuard 一键预设；支持 PEM / DER。",
          href: "/guide/certs",
          cta: "证书管理",
        },
        {
          icon: EyeOff,
          title: "按 Root 方案隐藏挂载",
          description:
            "适配 KernelSU（含 SukiSU Nova / FinaSU / BakaSU）、APatch（含 FolkPatch）与 Magisk + NoHello，可选 Zygisk 过滤。",
          href: "/guide/hide",
          cta: "挂载隐藏",
        },
        {
          icon: LayoutDashboard,
          title: "WebUI 与免重启热挂载",
          description:
            "管理器内可视化操作，三套界面风格；支持用户库与共享存储免重启临时挂载，提供正式版与 CI 更新通道。",
          href: "/guide/webui",
          cta: "WebUI 指南",
        },
      ]
    : [
        {
          icon: ShieldCheck,
          title: "Boot-time CA inject",
          description:
            "Merges your capture CAs into the system / APEX trust store on every boot without modifying system partitions.",
          href: "/en/guide/quickstart",
          cta: "Quick start",
        },
        {
          icon: Wrench,
          title: "Capture tool presets",
          description:
            "Auto-sync for Reqable & ProxyPin, one-tap presets for HTTPGlass, VNET, PCAPdroid, HttpCanary & AdGuard, plus PEM / DER.",
          href: "/en/guide/certs",
          cta: "Certificates",
        },
        {
          icon: EyeOff,
          title: "Per-root hiding",
          description:
            "Umount registration for KernelSU, APatch / FolkPatch, and Magisk + NoHello, with an optional Zygisk mount-trace filter.",
          href: "/en/guide/hide",
          cta: "Mount hiding",
        },
        {
          icon: LayoutDashboard,
          title: "WebUI & hot mount",
          description:
            "Manage everything in your root manager with 3 themes, no-reboot temporary mounts, and Stable / CI update channels.",
          href: "/en/guide/webui",
          cta: "WebUI guide",
        },
      ];

  return (
    <main className="relative flex flex-1 flex-col overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -top-24 -z-10 mx-auto h-80 max-w-4xl rounded-full bg-fd-primary/10 blur-3xl"
      />

      <section className="mx-auto flex w-full max-w-6xl flex-col items-center px-4 pt-10 pb-10 text-center sm:px-6 md:pt-20 md:pb-16">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-fd-border bg-fd-card/80 px-3 py-1 text-[11px] font-medium text-fd-muted-foreground shadow-xs backdrop-blur sm:mb-6 sm:px-3.5 sm:text-xs">
          <span className="h-2 w-2 rounded-full bg-fd-primary" />
          <span>Magisk · KernelSU · APatch · Android 7–18</span>
        </div>

        <img
          src={`${basePath}/icon-mark-light.png`}
          alt="CertBridge"
          width={96}
          height={96}
          className="mb-4 h-20 w-20 rounded-2xl shadow-md ring-1 ring-fd-border/60 sm:mb-6 sm:h-24 sm:w-24"
        />

        <h1 className="max-w-3xl text-2xl font-bold tracking-tight text-fd-foreground sm:text-5xl">
          {isZh ? "让系统信任抓包证书" : "System CA injection for Android"}
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-fd-muted-foreground sm:mt-4 sm:text-lg">
          {isZh
            ? "证书桥（CertBridge）— 兼容主流抓包工具，内置 WebUI、免重启热挂载与按 Root 方案区分的挂载隐藏。"
            : "CertBridge — Works with major capture tools, featuring a visual WebUI, no-reboot hot mounts, and per-root mount hiding."}
        </p>

        <div className="mt-6 flex w-full max-w-md flex-wrap items-center justify-center gap-2.5 sm:mt-8 sm:max-w-none sm:gap-3">
          <Link
            href={isZh ? "/guide/quickstart" : "/en/guide/quickstart"}
            className="inline-flex items-center gap-2 rounded-full bg-fd-primary px-5 py-2.5 text-sm font-semibold text-fd-primary-foreground shadow-sm transition hover:opacity-90 sm:px-6"
          >
            <span>{isZh ? "3 分钟快速上手" : "Quick start"}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>

          <Link
            href={isZh ? "/guide/install" : "/en/guide/install"}
            className="inline-flex items-center gap-2 rounded-full border border-fd-border bg-fd-card px-5 py-2.5 text-sm font-semibold text-fd-foreground transition hover:bg-fd-accent sm:px-6"
          >
            <Download className="h-4 w-4" />
            <span>{isZh ? "下载与安装" : "Download & install"}</span>
          </Link>

          {!isZh && (
            <Link
              href="/en/guide/faq"
              className="inline-flex items-center gap-2 rounded-full border border-fd-border bg-fd-card px-5 py-2.5 text-sm font-semibold text-fd-foreground transition hover:bg-fd-accent"
            >
              <span>FAQ</span>
            </Link>
          )}
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 pb-8 sm:px-6 sm:pb-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((item) => {
            const Icon = item.icon;
            return (
              <SpotlightCard key={item.title} href={item.href}>
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-fd-primary/10 text-fd-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="text-base font-semibold text-fd-foreground">
                  {item.title}
                </h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-fd-muted-foreground">
                  {item.description}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-fd-primary">
                  {item.cta}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </SpotlightCard>
            );
          })}
        </div>

        <div className="mt-8">
          <BootPipeline locale={locale} />
        </div>

        <div className="mt-8 flex justify-center">
          <img
            src={`${basePath}/brand/certbridge-kawaii-logo.svg`}
            alt={isZh ? "证书桥 CertBridge" : "CertBridge"}
            width={1600}
            height={900}
            loading="lazy"
            className="h-auto w-[min(72vw,17rem)] opacity-95"
          />
        </div>
      </section>

      <footer className="mt-auto border-t border-fd-border py-6 text-center text-xs text-fd-muted-foreground">
        {isZh
          ? "证书桥 · CertBridge — 由许小墨维护"
          : "CertBridge — Maintained by Xu Xiaomo"}
      </footer>
    </main>
  );
}
