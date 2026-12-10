import { i18n } from "@/lib/i18n";
import { defineI18nUI } from "fumadocs-ui/i18n";
import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";

export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const i18nUI = defineI18nUI(i18n, {
  zh: {
    displayName: "简体中文",
    search: "搜索文档",
    searchNoResult: "没有找到相关内容",
    toc: "本页目录",
    tocNoHeadings: "无标题",
    lastUpdate: "最后更新于",
    chooseLanguage: "切换语言",
    nextPage: "下一页",
    previousPage: "上一页",
    chooseTheme: "切换主题",
    editOnGithub: "在 GitHub 上编辑",
  },
  en: {
    displayName: "English",
  },
});

export function baseOptions(locale: "zh" | "en"): BaseLayoutProps {
  const isZh = locale === "zh";
  return {
    i18n: true,
    githubUrl: "https://github.com/Eikeitsu/CertBridge",
    nav: {
      url: isZh ? "/" : "/en",
      title: (
        <span className="inline-flex items-center gap-2 font-semibold">
          <img
            src={`${basePath}/icon.png`}
            alt="CertBridge"
            width={24}
            height={24}
            className="rounded-md"
          />
          <span>{isZh ? "证书桥" : "CertBridge"}</span>
        </span>
      ),
    },
    links: isZh
      ? [
          { text: "快速上手", url: "/guide/quickstart" },
          { text: "安装", url: "/guide/install" },
          { text: "证书管理", url: "/guide/certs" },
          { text: "常见问题", url: "/guide/faq" },
          { text: "更新日志", url: "/guide/changelog" },
        ]
      : [
          { text: "Quick start", url: "/en/guide/quickstart" },
          { text: "Install", url: "/en/guide/install" },
          { text: "Certificates", url: "/en/guide/certs" },
          { text: "FAQ", url: "/en/guide/faq" },
          { text: "Changelog", url: "/en/guide/changelog" },
        ],
  };
}
