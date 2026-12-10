# 安装、升级与卸载

::: tip 下载地址
正式安装包只在 GitHub Releases 发布：

**[https://github.com/Eikeitsu/CertBridge/releases](https://github.com/Eikeitsu/CertBridge/releases)**

文档站只提供使用说明，不托管安装包。
:::

## 环境要求

- **系统版本**：Android 7.0 – 18（API 24+）；Android 14+ 自动走 Conscrypt APEX 注入
- **Root 方案**：
  - **Magisk**（官方 / Alpha / Kitsune）
  - **KernelSU**（官方 / SukiSU Nova / FinaSU / BakaSU / KernelSU-Next / MKSU / RKSU）
  - **APatch**（官方 / FolkPatch / Aster / APatch-Next）
- **WebUI 要求**：使用模块网页界面需要支持 WebUI 的管理器（KernelSU 系、APatch 系、MMRL、WebUI-X 等）

## 下载哪个安装包

绝大多数用户只需要记住三条：

1. **真机（arm64）**：直接下 `CertBridge_v*_arm64.zip`（推荐默认，在线更新也指向此包）。
2. **老旧 32 位机或电脑模拟器**：按架构选 `*_arm32.zip`、`*_x86.zip`、`*_x64.zip`。
3. **只追求极小体积**：选 `CertBridge_v*_lite.zip`（内置约 8KB `cbx509` dex，不含 OpenSSL）。

| 文件名                    | 内容说明                                    | 适用设备                                      |
| ------------------------- | ------------------------------------------- | --------------------------------------------- |
| `CertBridge_v*_arm64.zip` | 完整版：含 arm64 OpenSSL + 对应 Zygisk 组件 | **默认推荐**，绝大多数现代手机                |
| `CertBridge_v*_arm32.zip` | 完整版：含 armeabi-v7a OpenSSL              | 32 位 ARM 设备                                |
| `CertBridge_v*_x86.zip`   | 完整版：含 x86 OpenSSL                      | x86 模拟器                                    |
| `CertBridge_v*_x64.zip`   | 完整版：含 x86_64 OpenSSL                   | x86_64 模拟器                                 |
| `CertBridge_v*_lite.zip`  | 轻量版：`cbx509` dex，无 OpenSSL            | 体积敏感；部分 Recovery 下扫描 App 证可能受限 |

::: info 关于切换完整版与 Lite 版
完整版与 Lite 版模块 id 均为 `CertBridge`，**不要同时安装**；直接覆盖刷入即可互换。
:::

## 刷入与音量键选择

1. 在 Root 管理器中选择下载好的 zip 刷入。
2. 刷入日志出现提示后，**20 秒内**按音量键选择安装方式。
3. 刷入完成后**重启设备**。

### 默认安装（音量上 / 等待超时）

适合绝大多数用户，开箱即用且默认痕迹最少：

| 组件 / 选项         | 默认行为                                                                   |
| ------------------- | -------------------------------------------------------------------------- |
| Reqable / ProxyPin  | 自动扫描已安装 App 的根证书；ProxyPin 未找到时使用内置兜底                 |
| WebUI               | 安装                                                                       |
| 免重启热挂载        | 安装                                                                       |
| 挂载隐藏协助        | **安装组件**，但 `hide_allow` **默认关闭**（可随时在 WebUI「隐藏」页开启） |
| Zygisk 挂载痕迹过滤 | **不安装**（多数场景靠 Root 自带 umount 即可）                             |
| 挂载模式            | 固定为 **完整兼容**（不依赖 Magic Mount 元模块）                           |

### 自定义安装（音量下）

按顺序通过音量键逐项确认：

1. Reqable / ProxyPin 开关
2. WebUI、免重启热挂载
3. 挂载隐藏协助（勾选后 `hide_allow` 默认开启）
4. **Zygisk 挂载痕迹过滤**（勾选后 `zn_hide_allow` 默认开启，需已启用 Zygisk）
5. 挂载模式（完整兼容 / 轻量 Magic）
6. 若本机检测到 HttpCanary、AdGuard、PCAPdroid、HTTPGlass、VNET 等，会按需询问导入为自定义证书

::: tip 无人值守安装
若 `/data/adb/certbridge/install_auto` 文件存在，刷入时会自动跳过音量键等待并执行默认安装（使用后自动删除）。WebUI 内一键更新也会利用此机制。
:::

## 管理器 Action 按钮

自 v2.2.1 起，模块管理器里的 **Action（运行）** 按钮为**只读状态面板**（适配部分管理器约 10 秒超时限制），点击后会快速输出当前 Root、挂载状态与已生效证书摘要，不再进行耗时交互。日常修改配置或发起热挂载请使用 [WebUI](/guide/webui) 或 [CLI](/reference/cli)。

## 在线更新与免重启热更新

### 正式通道与 CI 通道

- **正式通道**：默认 `updateJson` 指向文档站正式版（arm64 完整版）。
- **CI 通道**：可在 WebUI「更多 → 更新」中切换为 CI 通道，第一时间体验最新测试构建。

### 免重启热更新

当模块已安装且处于启用状态、且本次更新**未改动** `system/`、`sepolicy.rule`、`zygisk/` 时，覆盖刷入后会自动尝试**免重启热更新**——WebUI 与命令行脚本会立即生效。

以下情况仍需重启：首次安装、模块处于禁用状态、切换了 Zygisk 组件或挂载模式、或热更新回退到标准更新流程。

### 升级会保留哪些设置

覆盖升级会自动快照并保留你的核心开关、挂载模式、自定义证书及名单文件；组件本身（如是否安装 WebUI / Zygisk 过滤）以本次刷入选择为准。

## 卸载模块

在 Root 管理器中卸载证书桥后，**必须重启一次设备**。

卸载脚本会自动清理本模块登记的 umount 规则（ksud / SuSFS / NoHello / FolkPatch）并结束热挂载会话；为避免误伤其它证书模块叠层，开机永久 CA 挂载将在重启时彻底清除。
