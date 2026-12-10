---
layout: home
hero:
  name: 证书桥
  text: 让系统信任你的抓包 CA
  tagline: Magisk / KernelSU / APatch · Android 7–18 · 自动适配主流抓包软件 · WebUI 与挂载隐藏
  image:
    src: /icon-mark-light.png
    alt: 证书桥
  actions:
    - theme: brand
      text: 3 分钟上手
      link: /guide/quickstart
    - theme: alt
      text: 下载与安装
      link: /guide/install
features:
  - title: 开机自动注入系统信任
    details: 每次开机把系统 CA 与你的抓包 CA 合并，以绑定挂载的方式写入系统信任库，不修改系统分区。任一步失败会自动跳过，不影响系统原有证书。
  - title: 抓包工具开箱即用
    details: Reqable、ProxyPin 自动同步；HTTPGlass、VNET、PCAPdroid、HttpCanary、AdGuard 一键导入预设；支持 PEM / DER 自定义证书。
  - title: 按 Root 方案隐藏挂载
    details: 针对 KernelSU（含 SukiSU Nova、FinaSU、BakaSU）、APatch（含 FolkPatch 挂载清理）与 Magisk + NoHello 提供隐藏协助，可选 Zygisk 挂载痕迹过滤。
  - title: WebUI 与热挂载
    details: 在管理器内可视化管理，三套界面风格。支持不重启即时挂载用户库或共享存储中的证书；提供稳定版与 CI 更新通道。
---
