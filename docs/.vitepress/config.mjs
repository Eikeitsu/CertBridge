import { defineConfig } from "vitepress";

const repoName =
  process.env.VITEPRESS_BASE?.replace(/^\//, "").replace(/\/$/, "") || "CertBridge";

const zhNav = [
  { text: "首页", link: "/" },
  { text: "快速上手", link: "/guide/quickstart" },
  { text: "安装", link: "/guide/install" },
  { text: "证书管理", link: "/guide/certs" },
  { text: "常见问题", link: "/guide/faq" },
  {
    text: "更多",
    items: [
      { text: "WebUI 指南", link: "/guide/webui" },
      { text: "挂载隐藏", link: "/guide/hide" },
      { text: "抓包软件一览", link: "/guide/related" },
      { text: "LSPosed 解钉", link: "/guide/lsposed" },
      { text: "配置项参考", link: "/reference/config" },
      { text: "CLI 命令行", link: "/reference/cli" },
      { text: "原理与开发", link: "/reference/architecture" },
    ],
  },
  { text: "更新日志", link: "/guide/changelog" },
];

const zhSidebar = [
  {
    text: "使用指南",
    items: [
      { text: "快速上手", link: "/guide/quickstart" },
      { text: "安装、升级与卸载", link: "/guide/install" },
      { text: "证书管理与热挂载", link: "/guide/certs" },
      { text: "WebUI 使用指南", link: "/guide/webui" },
      { text: "挂载隐藏与防检测", link: "/guide/hide" },
      { text: "常见问题排查", link: "/guide/faq" },
    ],
  },
  {
    text: "抓包生态",
    items: [
      { text: "抓包软件一览", link: "/guide/related" },
      { text: "LSPosed 与解钉", link: "/guide/lsposed" },
    ],
  },
  {
    text: "进阶与开发参考",
    collapsed: true,
    items: [
      { text: "配置项与挂载模式", link: "/reference/config" },
      { text: "命令行 CLI", link: "/reference/cli" },
      { text: "工作原理与开发参考", link: "/reference/architecture" },
    ],
  },
  {
    text: "关于",
    items: [
      { text: "更新日志", link: "/guide/changelog" },
      { text: "致谢", link: "/guide/credits" },
    ],
  },
];

const enNav = [
  { text: "Quick start", link: "/en/guide/quickstart" },
  { text: "Install", link: "/en/guide/install" },
  {
    text: "Guides",
    items: [
      { text: "Certificates & hot mount", link: "/en/guide/certs" },
      { text: "WebUI guide", link: "/en/guide/webui" },
      { text: "Mount hiding", link: "/en/guide/hide" },
      { text: "Capture tools", link: "/en/guide/related" },
      { text: "LSPosed & unpinning", link: "/en/guide/lsposed" },
      { text: "FAQ", link: "/en/guide/faq" },
    ],
  },
  {
    text: "Reference",
    items: [
      { text: "Config & mount modes", link: "/en/reference/config" },
      { text: "CLI", link: "/en/reference/cli" },
      { text: "How it works", link: "/en/reference/architecture" },
    ],
  },
  { text: "Changelog", link: "/en/guide/changelog" },
];

const enSidebar = [
  {
    text: "Guide",
    items: [
      { text: "Quick start", link: "/en/guide/quickstart" },
      { text: "Install, upgrade & uninstall", link: "/en/guide/install" },
      { text: "Certificates & hot mount", link: "/en/guide/certs" },
      { text: "WebUI guide", link: "/en/guide/webui" },
      { text: "Mount hiding & anti-detection", link: "/en/guide/hide" },
      { text: "FAQ", link: "/en/guide/faq" },
    ],
  },
  {
    text: "Capture ecosystem",
    items: [
      { text: "Capture tools overview", link: "/en/guide/related" },
      { text: "LSPosed & unpinning", link: "/en/guide/lsposed" },
    ],
  },
  {
    text: "Advanced & developer reference",
    collapsed: true,
    items: [
      { text: "Configuration & mount modes", link: "/en/reference/config" },
      { text: "CLI", link: "/en/reference/cli" },
      { text: "How it works & developer reference", link: "/en/reference/architecture" },
    ],
  },
  {
    text: "About",
    items: [
      { text: "Changelog", link: "/en/guide/changelog" },
      { text: "Credits", link: "/en/guide/credits" },
    ],
  },
];

export default defineConfig({
  title: "CertBridge",
  description: "System CA inject for Magisk / KernelSU / APatch",
  base: `/${repoName}/`,
  // public/apks/*.apk 用绝对下载链，不走页面路由
  ignoreDeadLinks: [/\/apks\//],
  head: [
    ["link", { rel: "icon", type: "image/png", href: `/${repoName}/icon.png` }],
    ["link", { rel: "apple-touch-icon", href: `/${repoName}/icon.png` }],
  ],
  locales: {
    root: {
      label: "简体中文",
      lang: "zh-CN",
      title: "证书桥",
      description:
        "Magisk / KernelSU / APatch 系统 CA 注入：Android 7–18，主流抓包软件适配、挂载隐藏与 WebUI",
      themeConfig: {
        logo: "/icon.png",
        siteTitle: "证书桥",
        nav: zhNav,
        sidebar: zhSidebar,
        socialLinks: [{ icon: "github", link: "https://github.com/Eikeitsu/CertBridge" }],
        footer: {
          message: "证书桥 · CertBridge",
          copyright: "由许小墨维护",
        },
        search: { provider: "local" },
      },
    },
    en: {
      label: "English",
      lang: "en",
      link: "/en/",
      title: "CertBridge",
      description: "System CA inject for Magisk / KernelSU / APatch",
      themeConfig: {
        logo: "/icon.png",
        siteTitle: "CertBridge",
        nav: enNav,
        sidebar: enSidebar,
        socialLinks: [{ icon: "github", link: "https://github.com/Eikeitsu/CertBridge" }],
        footer: {
          message: "CertBridge",
          copyright: "Maintained by Xu Xiaomo",
        },
        search: { provider: "local" },
      },
    },
  },
});
