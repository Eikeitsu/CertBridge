---
layout: home
hero:
  name: CertBridge
  text: Let Android trust your capture CA
  tagline: Magisk / KernelSU / APatch · Android 7–18 · Works with major capture tools · WebUI and mount hiding
  image:
    src: /icon-mark-light.png
    alt: CertBridge
  actions:
    - theme: brand
      text: 3-minute quick start
      link: /en/guide/quickstart
    - theme: alt
      text: Download & install
      link: /en/guide/install
features:
  - title: Automatic system-trust injection
    details: On every boot, the system CA set and your capture CAs are merged and bind-mounted into the system trust store without modifying system partitions. If a step fails, it is skipped and the stock store is left intact.
  - title: Capture tools work out of the box
    details: Reqable and ProxyPin sync automatically. HTTPGlass, VNET, PCAPdroid, HttpCanary, and AdGuard can be imported with one tap. PEM / DER custom certificates are supported.
  - title: Mount hiding by root solution
    details: Assistance for KernelSU (including SukiSU Nova, FinaSU, and BakaSU), APatch (including FolkPatch mount cleanup), and Magisk with NoHello. An optional Zygisk mount-trace filter is also available.
  - title: WebUI and hot mount
    details: Visual management inside your root manager with three theme styles. Certificates from the user store or shared storage can be mounted without a reboot. Stable and CI update channels are both available.
---
