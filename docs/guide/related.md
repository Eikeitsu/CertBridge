# 相关软件

证书桥主要把 CA **写入系统信任库**，不提供抓包代理本身。下面列出会自动检测、询问导入，或常用手动导入的工具。

个别 App 因证书锁定仍断网时，另见 [LSPosed 模块](/guide/lsposed)。

## 自动 / 安装时可导入

| 软件           | 链接                                                 | 与证书桥的关系                                                                                                                              |
| -------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| **Reqable**    | [reqable.com](https://reqable.com)                   | 从已安装 App 读取根证（**不内置**样例）；可开关；开机 / 刷新可再同步                                                                        |
| **ProxyPin**   | [GitHub](https://github.com/wanghongenpin/proxypin)  | 优先 App；未检测到且安装时启用了 ProxyPin → 模块内置兜底；可开关                                                                            |
| **HttpCanary** | [GitHub](https://github.com/MegatronKing/HttpCanary) | 安装扫描 / WebUI 预设可导入为**自定义**证书                                                                                                 |
| **PCAPdroid**  | [GitHub](https://github.com/emanuele-f/PCAPdroid)    | 安装扫描 / WebUI 预设；常见 `files/cacert.pem` 或 Download `PCAPdroid_CA.*`                                                                 |
| **HTTPGlass**  | [httpglass.com](https://www.httpglass.com/android/)  | 安装扫描 / WebUI 预设；证书页保存的 `Download/HTTPGlass-Root-CA.crt`                                                                        |
| **VNET**       | [vnet-tech.com](https://www.vnet-tech.com/)          | 安装扫描 / WebUI 预设；开始抓包时保存的 `CA.pem`（优先 App 目录，其次 Download）                                                            |
| **ADGuard**    | [adguard.com](https://adguard.com)                   | 先在 App 把双证装进**用户库**；证书桥只把 **Personal**（`0f4ed297.*`）提升到系统自定义。**Intermediate 留用户库**，不代装、热挂载也不进系统 |

刷新 WebUI 时，若检测到 HttpCanary 现场 CA 或用户库中的 AdGuard Personal 且指纹未见，也可能提示导入。

## 需手动导入

Charles、mitmproxy、PCAPdroid、HTTPGlass、VNET、HttpCanary（未在安装时导入）等：

- WebUI「证书」页上传 PEM / DER
- 或将文件放入模块 `certs/custom/`，下次开机合并
- 部分常见路径支持一键导入预设（见证书页提示）

临时试用用户凭据区或存储卡里的 CA：用可选 [热挂载](/guide/config#热挂载)（重启后失效）。永久请用自定义导入。

## 抓包注意

- **用户证书**（凭据 / `cacerts-added`）≠ **系统证书**。很多 App 不会按系统 CA 同等信任用户区证书；本模块注入目标是 system / APEX 信任库。
- 对 Reqable / ProxyPin / 被抓包 App 开启「卸载模块」会导致「根证书未安装」或断网，见 [挂载隐藏](/guide/hide) 与 [常见问题](/guide/faq#root-cert-missing)。
- 白名单为空能抓、只勾单个 App 却断网，多为抓包软件单应用 VPN / DNS 问题，见 [FAQ](/guide/faq#whitelist-disconnect)。

确认 App 内指纹与模块里启用的证书一致后再抓包。
