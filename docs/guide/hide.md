# 挂载隐藏与防检测

证书桥通过 **bind mount** 将合并后的 CA 挂到系统信任库路径。对于银行、支付、游戏或风控类 App，检测方可能从 `mountinfo`、路径特征或信任库内容发现挂载痕迹。

证书桥提供两套**互不替代、可并行使用**的可选能力：

- **内核 / 管理器侧卸载（隐藏协助 `hide_allow`）**：把证书挂载路径登记到 Root 的卸载表，让「卸载模块 / 排除修改」名单内的 App 彻底看不到这条挂载。
- **进程内读表过滤（Zygisk 挂载过滤 `zn_hide_allow`）**：在不卸载挂载的前提下，从目标进程读到的 `mountinfo` / `maps` 中擦除本模块相关痕迹。

::: warning 抓包必读红线（最重要）
证书要生效，进程必须能看到 cacerts 上的挂载。如果对某个 App 开启了 **卸载模块 / DenyList umount / 排除修改**：

- **对抓包软件（Reqable / ProxyPin 等）开启** → 软件内提示 **「根证书未安装」**。
- **对被抓包的目标 App 开启** → 目标 App 看不到抓包 CA，一开抓包就 **断网 / 证书错误**。

**正确做法**：只对需要躲检测、且**不参与本次抓包**的 App 开启卸载；抓包软件与被抓包目标一律保持关闭。
:::

## 隐藏协助（自动登记 umount 路径）

| 安装方式   | 是否安装组件 | `hide_allow` 默认值                           |
| ---------- | ------------ | --------------------------------------------- |
| 默认安装   | **安装**     | **关闭**（`0`，可在 WebUI「隐藏」页随时开启） |
| 自定义安装 | 音量键可选   | 勾选后 **默认开启**（`1`）                    |

开启 `hide_allow` 后，每次开机注入或热挂载成功，模块会自动探测本机可用的隐藏通道并登记实际挂载的 cacerts 路径（含 Android 14+ 的 APEX 路径）。关闭开关或卸载模块时，会立即清理本模块登记的路径（**不会**清空其它模块的规则）。

::: tip 验证是否生效
开启隐藏协助或修改完 Root 的卸载名单后，只需**强停目标检测 App 再重新打开**即可验证，不必每次重启手机。
:::

## 按 Root 方案配置指南

### KernelSU 系（官方 / SukiSU Nova / FinaSU / BakaSU / KSU-Next）

1. 在管理器中仅对需要躲检测的 App 开启 **「卸载模块」**，并确认管理器设置里的 **「内核级卸载 / kernel_umount」** 处于开启状态。
2. 切勿对 Reqable / ProxyPin / 被抓包目标开启「卸载模块」。
3. 在证书桥 WebUI「隐藏」页开启 **挂载隐藏协助（`hide_allow`）**。
   - **不强制要求 SuSFS**：有 `ksud` 内核 umount 即可直接写入内核 umount 表；若本机另有 SuSFS / `susfs4ksu`，模块也会并行配合。
   - **APEX 隔离**：开机完成后模块会自动把 APEX 挂载从 init 拆走，仅保留 zygote 侧的 private 挂载，并以 `MNT_DETACH`（flags `2`）重登记，进一步减少 `/proc/1/mountinfo` 暴露。
4. 软重启后若挂载状态异常，优先执行一次**冷重启**做基线验证。

### APatch 系（官方 / FolkPatch / Aster）

根据你使用的分支选择对应通道：

- **FolkPatch（新版）**：
  1. 在 FolkPatch 设置中开启 **挂载清理（Mount Cleanup）** 功能。
  2. 在证书桥 WebUI「隐藏」页开启 `hide_allow`（或点击「立刻重登记」），模块会自动调用 `apd mount-cleanup save` 将证书挂载路径写入 `/data/adb/ap/UmountPATH`（纯路径，无注释行）。
  3. 关闭隐藏协助或卸载模块时，证书桥会自动移除自己登记的路径，保留你手动添加的其它路径。
- **APatch / Aster / 搭配 NoHello**：
  1. 仅对需要躲检测的 App 开启 **「排除修改」**（勿对抓包链路开启）。
  2. 安装 **NeoZygisk / ReZygisk / ZygiskNext** + **NoHello**；开启 `hide_allow` 后，证书桥会自动在 `/data/adb/nohello/umount` 写入托管 `point` 规则，由排除列表决定对哪些 App 执行 umount。

### Magisk（官方 / Alpha / Kitsune）

1. Magisk 没有官方路径级 umount CLI，仅靠内置 DenyList 无法卸掉脚本注入的 cacerts 挂载。
2. 推荐搭配 **ZygiskNext / ReZygisk / NeoZygisk** + **NoHello**（或 Shamiko 等），仅将检测 App 列入排除列表，勿列入抓包链路。
3. 开启 `hide_allow` 后，模块会自动把 cacerts 路径写入 NoHello `point` 规则并生成 `umount_persist` 标记。

## Zygisk 挂载痕迹过滤（可选组件） {#zygisk-挂载痕迹过滤}

**默认安装不装此组件**，需在自定义安装中勾选（要求设备已启用 Zygisk）。勾选后 `zn_hide_allow` 默认开启。

### 它和「卸载模块」有什么区别

- **卸载模块（umount）**：真正从目标进程拆掉证书挂载 → 检测不到挂载，但该进程也用不了抓包 CA。
- **Zygisk 过滤**：**不拆挂载、保留 CA**，仅在目标进程读取 `mountinfo` / `mounts` / `maps` / `smaps` / `readlink` 时擦除指向本模块的路径字面量（保留整行，避免挂载图断裂导致闪退），并对命中目标默认隐藏 `[anonymous]` 跳板页（可用 `zn_hide_anon_exec=0` 关闭）。

### 黑白名单模式

可在 WebUI「隐藏」页切换模式并用图形化列表勾选应用（修改后需**强停目标 App**）：

| 模式               | 对应文件                  | 规则说明                                                    |
| ------------------ | ------------------------- | ----------------------------------------------------------- |
| **黑名单（默认）** | `config/zn_blacklist.txt` | **只过滤名单内的 App**；名单为空 = 不过滤任何 App（推荐）   |
| **白名单**         | `config/zn_whitelist.txt` | **名单内不过滤，其余全机过滤**；名单为空 ≈ 过滤全机（慎用） |

抓包 App 在两种模式下均永久豁免，不会被误伤。未命中名单的进程会自动 `DLCLOSE` 卸载 so。

## 冷门实验（默认全关）

为保持默认痕迹最少，以下兼容开关默认全部关闭；**正常能抓包时不要去动**，只有少数特殊机型出现证书不生效时，再到 WebUI「隐藏 → 冷门实验」按需尝试：

- **强制补注抓包 App（`force_bind_capture`）**：即使抓包软件被开了卸载模块也尝试强注（不推荐，正确做法是关闭抓包软件的卸载模块）。
- **晚注入（`late_inject`）**：`boot_completed` 后再次扫描并补注应用命名空间。
- **开机同步注入 Zygote（`boot_bind_zygote`）** / **多 APEX 目标（`boot_multi_apex`）** / **开机后复核自愈（`service_probe`）**。

所有实验项的详细键名与行为见 [配置项与挂载模式](/reference/config)。
