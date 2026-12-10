# 配置项与挂载模式

普通用户建议直接使用 [WebUI](/guide/webui) 调整设置。本页为进阶用户与脚本自动化提供完整键值与挂载策略参考；命令行读写方式见 [命令行 CLI](/reference/cli)。

## 配置文件一览

路径前缀默认在 `/data/adb/modules/CertBridge/`，用户持久化开关同步落在 `/data/adb/certbridge/user.conf`：

| 文件                          | 作用                                              |
| ----------------------------- | ------------------------------------------------- |
| `config/certs.conf`           | 模块配置模板与生效开关（由 `user.conf` 覆盖优先） |
| `config/zn_blacklist.txt`     | Zygisk 过滤黑名单（`zn_filter_mode=blacklist`）   |
| `config/zn_whitelist.txt`     | Zygisk 过滤白名单（`zn_filter_mode=whitelist`）   |
| `config/install-profile.conf` | 安装时写入的组件档案（只读）                      |
| `data/state/`                 | 运行态缓存、隐藏协助状态与 FolkPatch 登记记录     |

## `certs.conf` 完整键表

### 基础与证书开关

| 键               | 默认值   | 说明                                                 |
| ---------------- | -------- | ---------------------------------------------------- |
| `schema_version` | `4`      | 配置结构版本（用于升级迁移判断）                     |
| `reqable`        | `1`      | 启用从 App 同步的 Reqable CA                         |
| `proxypin`       | `1`      | 启用 ProxyPin CA（优先 App，未找到时用内置兜底）     |
| `hot_allow`      | `1`      | 允许 WebUI / CLI 发起免重启热挂载（需已装组件）      |
| `quiet_prop`     | `0`      | `0`=模块列表写入动态状态与证书摘要；`1`=保持中性简介 |
| `ui_lang`        | `system` | 界面与模块简介语言：`system` \| `zh-CN` \| `en`      |

### 挂载模式与 Android 14–18 策略 {#挂载模式}

可在自定义安装或 WebUI「更多 → 挂载与注入」切换，**需重启生效**。

| 模式                      | Android 7–13                               | Android 14–18（默认 `experimental_14_system=skip`）             |
| ------------------------- | ------------------------------------------ | --------------------------------------------------------------- |
| **完整兼容** `compatible` | 脚本整库合并并 bind 到 system cacerts      | 脚本 bind **APEX**，默认跳过 system                             |
| **轻量 Magic** `magic`    | 仅通过 Magic Mount 叠放 addon 到 `system/` | 脚本 bind **APEX**；`experimental_14_system=auto` 时叠放 system |

- **完整兼容（默认）**：不依赖 Magic Mount 元模块，模块 `system/` 目录保持为空，避免空目录遮蔽整库。
- **轻量 Magic**：仅写入启用的 addon `hash.N` 到模块 `system/etc/security/cacerts/`。Magisk 通常可直接叠放；KernelSU / APatch 下若管理器把整目录替换掉导致系统 CA 骤减、大面积 TLS 失败，请立刻切回 `compatible` 并重启。

#### Magic Mount 元模块 {#magic-mount-meta}

「元模块」指管理器侧把模块 `system/` 叠进系统分区的挂载引擎（与 SuSFS / NoHello / ZygiskNext 等隐藏助手无关）：

| Root 方案          | 完整兼容 `compatible`   | 轻量 Magic `magic`                           |
| ------------------ | ----------------------- | -------------------------------------------- |
| Magisk             | 脚本 bind，不依赖元模块 | 内置叠层通常可用                             |
| KernelSU 系        | 脚本 bind，不依赖元模块 | 依赖元模块 / 内核叠层；整目录替换会伤系统库  |
| APatch / FolkPatch | 脚本 bind，不依赖元模块 | 依赖 Folk Mount / 元模块；异常时改回完整兼容 |

#### `experimental_14_system` 与 `tmpfs_style`

| 键                       | 可选值                                | 默认值 | 说明                                                                                                      |
| ------------------------ | ------------------------------------- | ------ | --------------------------------------------------------------------------------------------------------- |
| `experimental_14_system` | `skip` \| `auto`                      | `skip` | 仅 Android 14+：`skip`=只处理 APEX 减少痕迹；`auto`=同时按 `mount_mode` 处理 system                       |
| `tmpfs_style`            | `dev` \| `mnt` \| `short` \| `legacy` | `dev`  | 临时合并目录风格（`/dev/.fs*`、`/mnt/.ca*`、`local/tmp`、历史 `sys-ca-merge*`）；**不能替代 umount 隐藏** |

### 隐藏与 Zygisk 过滤

安装对应组件后生效：

| 键                  | 默认值                    | 说明                                                                        |
| ------------------- | ------------------------- | --------------------------------------------------------------------------- |
| `hide_allow`        | 默认装 `0` / 自定义选 `1` | 开启后自动登记 ksud / SuSFS / NoHello / FolkPatch umount                    |
| `zn_hide_allow`     | 自定义选 `1`              | 开启 Zygisk 挂载痕迹过滤                                                    |
| `zn_filter_mode`    | `blacklist`               | `blacklist`（仅过滤黑名单，空=不过滤）\| `whitelist`（白名单豁免，空≈全机） |
| `zn_hide_anon_exec` | 缺省开                    | 命中目标默认隐藏 `[anonymous]` 跳板 maps；显式设 `0` 可关闭                 |

### 冷门实验（默认全关）

默认追求最少痕迹，仅在特定机型出现证书不生效时开启：

| 键                   | 默认值 | 说明                                                             |
| -------------------- | ------ | ---------------------------------------------------------------- |
| `force_bind_capture` | `0`    | `1`=命名空间强制补注 Reqable / ProxyPin；默认尊重「卸载模块」    |
| `late_inject`        | `0`    | `1`=`boot_completed` 后再次扫描补注应用命名空间（痕迹更多）      |
| `boot_bind_zygote`   | `0`    | `1`=开机主动 nsenter zygote；默认只 bind init                    |
| `boot_multi_apex`    | `0`    | `1`=按完整双模式目标列表挂载（含 `@版本`）；默认 14+ 只绑主 APEX |
| `service_probe`      | `0`    | 仅 `late_inject=1` 时有效：`1`=开启退避校验与延迟自愈            |

## Zygisk 黑白名单文件格式

- 一行一个包名（支持 `:进程后缀`）
- `#` 开头为注释，空行忽略
- 抓包 App 在两种模式下均永久豁免
- 修改后需**强停相关 App** 生效，详见 [挂载隐藏与防检测](/guide/hide#zygisk-挂载痕迹过滤)
