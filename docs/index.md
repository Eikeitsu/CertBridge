---
layout: home
hero:
  name: 证书桥
  text: 让系统信任抓包证书
  tagline: Magisk / KernelSU / APatch · Android 7–18 · 兼容主流抓包工具 · WebUI 与挂载隐藏
  image:
    src: /icon-mark-light.png
    alt: CertBridge
  actions:
    - theme: brand
      text: 快速上手
      link: /guide/quickstart
    - theme: alt
      text: 下载与安装
      link: /guide/install
features:
  - title: 开机自动注入系统信任
    details: 每次开机合并系统与抓包 CA 并绑定挂载到系统信任库，不修改系统分区；校验失败自动跳过，不影响原库。
    link: /guide/quickstart
    linkText: 快速上手
  - title: 抓包工具开箱即用
    details: Reqable、ProxyPin 自动同步；HTTPGlass、VNET、PCAPdroid、HttpCanary、AdGuard 一键预设；支持 PEM / DER。
    link: /guide/certs
    linkText: 证书管理
  - title: 按 Root 方案隐藏挂载
    details: 适配 KernelSU（含 SukiSU Nova / FinaSU / BakaSU）、APatch（含 FolkPatch）与 Magisk + NoHello，可选 Zygisk 过滤。
    link: /guide/hide
    linkText: 挂载隐藏
  - title: WebUI 与免重启热挂载
    details: 管理器内可视化操作，三套界面风格；支持用户库与共享存储免重启临时挂载，提供正式版与 CI 更新通道。
    link: /guide/webui
    linkText: WebUI 指南
---
