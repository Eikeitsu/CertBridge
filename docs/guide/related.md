# 抓包软件一览

证书桥只负责把 CA **写入系统信任库**，不提供抓包代理本身。下表整理了与证书桥配合良好的主流抓包软件及导入方式，具体操作步骤见 [证书管理与热挂载](/guide/certs)。

若系统 CA 已生效但个别 App 因证书锁定仍断网，请查看 [LSPosed 与解钉](/guide/lsposed)。

## 自动同步与一键预设

| 软件           | 官网 / 仓库                                          | 证书桥支持方式                                                                                                        |
| -------------- | ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| **Reqable**    | [reqable.com](https://reqable.com)                   | 内置自动同步（支持 `reqable-ca.crt` / `reqable-root.crt`），不内置样例                                                |
| **ProxyPin**   | [GitHub](https://github.com/wanghongenpin/proxypin)  | 内置自动同步；未检测到 App 证书时可选内置兜底                                                                         |
| **HTTPGlass**  | [httpglass.com](https://www.httpglass.com/android/)  | 安装扫描 + WebUI 一键预设（`Download/HTTPGlass-Root-CA.crt`）                                                         |
| **VNET**       | [vnet-tech.com](https://www.vnet-tech.com/)          | 安装扫描 + WebUI 一键预设（`CA.pem`，优先 App 目录，其次 Download）                                                   |
| **PCAPdroid**  | [GitHub](https://github.com/emanuele-f/PCAPdroid)    | 安装扫描 + WebUI 一键预设（`files/cacert.pem` 或 `Download/PCAPdroid_CA.*`）                                          |
| **HttpCanary** | [GitHub](https://github.com/MegatronKing/HttpCanary) | 安装扫描 + WebUI 一键预设导入为自定义证书                                                                             |
| **AdGuard**    | [adguard.com](https://adguard.com)                   | 双证适配：先在 App 把双证装进用户库，证书桥只把 **Personal**（`0f4ed297.*`）提升到系统库，**Intermediate 保留用户库** |

## 其它工具（手动上传 PEM / DER）

Charles、mitmproxy、Fiddler、Burp Suite 等桌面或移动端代理工具：

1. 将根证书导出为 **PEM** 或 **DER** 格式并传到手机。
2. 在 WebUI「证书 → 自定义证书」直接上传，保存后**重启**生效。
3. 若仅需临时试用，也可把证书装进系统用户区或放到存储卡后使用 [免重启热挂载](/guide/certs#热挂载)。

## 配合抓包时的三条提醒

- **用户证书 ≠ 系统证书**：Android 7+ 多数 App 不信任用户区 CA，必须写入系统 / APEX 信任库。
- **勿对抓包链路开卸载模块**：抓包软件和被抓包 App 都不要加入 Root 的卸载 / 排除名单，否则会出现「根证书未安装」或断网，见 [挂载隐藏](/guide/hide)。
- **指纹一致再抓包**：重新生成证书后请回到 WebUI 刷新同步并核对指纹。
