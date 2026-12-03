# 更新日志 / Changelog

> English notes are under each version's Chinese block — scroll down a bit to find them.
> English text is machine-translated (e.g. Google Translate) and may be awkward or imprecise.

---

## v5.2.1

### 中文

- **优化 AdGuard**：仅从用户库 `0f4ed297.*` 提升 Personal 到系统自定义；不代装 Intermediate；热挂载仍禁止 Intermediate 进系统
- **Root 识别**：适配 APatch 分支 _**Aster**_（`me.yuki.aster`）与 _**FolkPatch**_（`me.yuki.folk`）；并识别KernelSU分支 _**FinaSU**_（`me.yuki.fina`）、；umount 登记前去掉路径尾 `/`
- **隐藏协助**：只写/清内核 umount 表；清理冗余代码
- **证书预设**：新增 HTTPGlass（`com.nutiverse.httpglass` / `Download/HTTPGlass-Root-CA.crt`）、VNET（`com.vnet.tech` / `CA.pem`）；安装扫描与 WebUI 一键导入可用

### English

- **Optimize AdGuard**: Only upgrade Personal to system-customized from the user library `0f4ed297.*`; do not install Intermediate on behalf of the user; hot mounting still prohibits Intermediate from entering the system.
- **Root Identification**: Adapt APatch branch _**Aster**_ (`me.yuki.aster`) and _**FolkPatch**_ (`me.yuki.folk`); and identify KernelSU branch _**FinaSU**_ (`me.yuki.fina`); remove the trailing path `/` before umount registration
- **Hidden Assistance**: Write-only/Clear kernel umount table; clean up redundant code
- **Certificate Preset**: Added HTTPGlass (`com.nutiverse.httpglass` / `Download/HTTPGlass-Root-CA.crt`), VNET (`com.vnet.tech` / `CA.pem`); Installation scan and one-click import via WebUI are available

## v5.2.0

### 中文

> Reqable 近期的更新将增强模式列入了VIP功能，所以开启抓包会显示未知应用，此问题与证书桥模块无关

- **修复安装易失败**：热更新改为 `set_perm` / `t_module` 之后再启动；清理 `modules_update` 须见 `.cb_install_ready` 且 `module.prop` 与本轮一致；新开刷包会先停旧 worker，避免误删暂存导致管理器报 `module.prop` 丢失
- **安装写 conf 防 NUL**：`$MODPATH/config/certs.conf` 不再 `sed -i`（与 `user.conf` 同 awk→tmp→mv）；启动自愈含 NUL 的 conf
- **优化 [#39](https://github.com/Eikeitsu/CertBridge/issues/39)**：开机减 fork（`${var##*/}`、整目录 `cp -a`、日志少子 shell）；APEX 按 mount id 去重无版本 / `@版本` cacerts
- **修复 [#38](https://github.com/Eikeitsu/CertBridge/issues/38)**：AdGuard Personal → 系统自定义、Intermediate → 用户库；安装 / 同步 / 预设成对写入；手动导入与热挂载用户区 / `all` 均不把 Intermediate 提进系统库
- **体验 [#40](https://github.com/Eikeitsu/CertBridge/issues/40)**：运行正常时模块 `description` 字面 `\n` 双行（计数 + 证书名）；异常仍单行；`module.prop` 用 ENVIRON 写入，避免 awk 解成真换行
- **Reqable 证书新文件名**：兼容新版本Reqable证书 `reqable-ca.crt`（仍支持旧版证书 `reqable-root.crt`）
- **SukiSU Nova**：识别 `com.sukisu.nova`（兼容旧 `ultra`）；Root 探测与 WebUI「打开管理器」已跟上
- **安装导入更稳（Android 14+ / 17）**：Reqable / ProxyPin 补 `/data/data`、`user_ce`、无 `certificate/`、`app_flutter/` 与 Download；隔离 mount ns 下经 init / 目标进程 root 再探
- **隐藏登记跟进 ksud**：优先当场 `umount add`（可选 `save` / `umount-config`），SuSFS 仅可选；登记 flags 改 0（上游对 `MNT_DETACH` 会 -39）；CLI 风格本 boot 缓存；去掉已弃用 `add_sus_mount`
- **apex 挂载从 init 拆走**：boot_completed 后 zygote 侧改 private 再卸 init；`/proc/1/mountinfo` 不再留该 tmpfs；已跑 App 需强停。进程内是否卸掉仍看 umount / 排除名单
- **安装音量键**：打包保证 `volkey-*` 可执行，装机再 `chmod`，减少回退 `getevent` 弹出系统音量条
- **WebUI 减卡顿**：静默刷新默认不跑 `sync_apps`；App 标签按缺失包查询；优先 `bridge.toast`；Hide / Certs / Log / More 共用 `use*PageModel`
- **内部整理**：删未接入的 `AppShell` / 旧入口；隐藏探测去掉恒返别名；安装摘要 i18n；文档 / 隐藏页改中性表述

### English

> Recent updates to Reqable have added Enhanced Mode to the VIP features, so enabling packet capture will show unknown applications. This issue is not related to the certificate bridge module.

- **Repair installation is likely to fail**: Restart after changing the hot update to `set_perm` / `t_module`; Cleaning `modules_update` requires `.cb_install_ready` to be visible and `module.prop` to be consistent with this round; A new flash package will first stop the old worker to avoid accidental deletion of temporary storage, which would cause the manager to report `module.prop` as missing.
- **Install write conf to prevent NUL**: `$MODPATH/config/certs.conf` no longer `sed -i` (with `user.conf` same awk→tmp→mv); start self-healing conf containing NUL
- **Optimization [#39](https://github.com/Eikeitsu/CertBridge/issues/39)**: Startup fork reduction (`${var##*/}`, full directory `cp -a`, fewer subshells for logs); APEX deduplication by mount ID without version / `@版本` cacerts
- **Fix [#38](https://github.com/Eikeitsu/CertBridge/issues/38)**: AdGuard Personal → System Customization, Intermediate → User Library; Installation / Synchronization / Preset Paired Writing; Manual Import and Hot-Mount User Area / `all` do not promote Intermediate to the System Library.
- **Experience [#40](https://github.com/Eikeitsu/CertBridge/issues/40)**: When operating normally, the module `description` displays `\n` in two lines (count + certificate name); it remains in a single line when abnormal; `module.prop` is written using ENVIRON to avoid awk interpreting it as a real newline.
- **Reqable Certificate New File Name**: Compatible with the new version of the Reqable certificate `reqable-ca.crt` (still supports the old version of the certificate `reqable-root.crt`)
- **SukiSU Nova**: Recognizes `com.sukisu.nova` (compatible with old `ultra`); Root detection and WebUI "Open Manager" have been updated.
- **Installation and import are more stable (Android 14+ / 17)**: Reqable / ProxyPin patch `/data/data`, `user_ce`, no `certificate/`, `app_flutter/` and Download; Further investigation into isolation under mount ns via init / target process root
- **Hidden registration follow-up ksud**: Prioritize on-site `umount add` (optional `save` / `umount-config`), SuSFS is only optional; Change registration flags to 0 (upstream to `MNT_DETACH` will be -39); CLI-style boot cache; Remove deprecated `add_sus_mount`
- **Apex mount is removed from init**: After boot_completed, the zygote side changes to private and then unmounts init; `/proc/1/mountinfo` no longer retains this tmpfs; running apps need to be forcibly stopped. Whether to unmount within the process still depends on umount / exclusion list
- **Install Volume Key**: Ensure packaging `volkey-*` is executable; install again `chmod`, reduce rollback `getevent`, pop up system volume bar
- **WebUI Lag Reduction**: Silent refresh does not run by default `sync_apps`; App labels are queried by missing packages; Prioritize `bridge.toast`; Hide / Certs / Log / More share `use*PageModel`
- **Internal Cleanup**: Removed unconnected `AppShell` / old entry; removed constant return alias from hidden detection; added installation summary i18n; changed language in documents / hidden pages to neutral expressions

## v5.1.2

### 中文

- **KernelSU Next 模块横幅**：`module.prop` 增加 `banner=banner.png`，打包打入根目录背景图（管理器模块卡片背景）
- **KernelSU Modules 清单**：仓库根目录增加 `module.yaml`（`assetPattern` 指向 `CertBridge_*_arm64.zip`）
- **修复 Found KSU 回归**：收回会放大痕迹的探测——`hide_allow=0` 时 status 不再跑 ksud/SuSFS CLI；`detect_root_impl` 只报 Root 大类；默认不执行 `ksud -V`（需 `CERTBRIDGE_PROBE_KSUD=1`）；Action 只用大类；`--quick` 跳过 flavor。另减开机 nsenter：`late_inject=0` 时状态校验读 mountinfo；orphan / generation_busy 少进 ns；隐藏登记默认不扫 zygote

### English

- **KernelSU Next module banner**: `module.prop` Add `banner=banner.png`, package into the root directory background image (manager module card background)
- **KernelSU Modules manifest**: Add `module.yaml` to repository root (`assetPattern` points to `CertBridge_*_arm64.zip`)
- **Repair Found KSU Return to**: Retract the detection that will amplify the trace - status no longer runs ksud/SuSFS CLI when `hide_allow=0`; `detect_root_impl` only reports the Root category; default does not execute `ksud -V` (requires `CERTBRIDGE_PROBE_KSUD=1`); Action only uses the large category; `--quick` skips flavor. Also reduce the startup nsenter: status check when `late_inject=0` read mountinfo; orphan/generation_busy less ns; hide registration default does not sweep zygote

## v5.1.1

### 中文

- **文档**：[LSPosed 模块] 增补会员类模块（Fuck for VIP / NewHookVip）说明——其「拓展」常含与 SSL 绕过、去 VPN 检测等同类能力
- **Zygisk 过滤稳健性（so）**：非目标进程 `DLCLOSE` 卸库；目标进程保留 so。mountinfo/mounts **擦洗路径字面量、保留整行**（不再删行扯断 mount id）。hooks 异常 **fail-open**；readlink 目标改写为良性路径（不再 `ENOENT`）。更新 `zygisk/*.so` 需**重启**后生效
- **挂钩目标默认藏跳板 maps**：「默认不藏匿名页」改为——黑名单命中后默认从 maps/smaps 隐藏 `[anonymous]` 可执行页（PLT 跳板；smaps 仍整段 VMA 丢弃）；无名 `00:00 0` 可执行页仅藏 ≤4MiB。显式 `zn_hide_anon_exec=0` 可关。改名单后强停 App

### English

- **Documentation**: [LSPosed Module] Added membership module (Fuck for VIP/NewHookVip) description - its "extension" often contains the same kind of capabilities as SSL bypass and VPN detection
- **Zygisk filtering robustness (so)**: non-target process `DLCLOSE` dumpstore; target process preserves so. mountinfo/mounts**scrubbing path literals, keeps the entire row**(no longer deleting row tearing mount id). hooks exception**fail-open**; rewrite readlink target to benign path (no longer `ENOENT`). Updating `zygisk/*.so` will take effect after **restarts**
- **hook target default collection springboard maps**: "Do not hide anonymous pages by default" was changed to —— Hide `[anonymous]` executable pages from maps/smaps by default after the blacklist hit (PLT springboard; smaps are still discarded by the entire VMA); anonymous `00:00 0` executable pages are only hidden ≤ 4MiB. Explicit `zn_hide_anon_exec=0` can be closed. Force stop the app after changing the list

## v5.1.0

### 中文

- **文档**：新增 [LSPosed 模块] 页面，收集社区一些 ssl 证书相关 XP 模块以及 vpn 代理相关模块
- **安装音量键**：`install/tools/volkey`（`EVIOCGRAB`）仅安装期防系统音量条；装完随 `install/` / `META-INF` / `customize.sh` 清除，不进运行时模块目录；缺省回退 `getevent`
- **修复 Zygisk 过滤误伤正常 App**：默认不再从 maps/smaps 抽掉匿名可执行页（曾导致闪退/断网）；仅过滤本模块路径痕迹。可选 `zn_hide_anon_exec=1`；收紧 mount 表路径匹配
- **Zygisk 黑白名单**：`zn_filter_mode=blacklist`（默认，仅过滤黑名单，空=不过滤）\| `whitelist`（名单内豁免，空≈全机）；`zn_blacklist.txt` / `zn_whitelist.txt`；抓包永久豁免
- **补齐读表漏网路径**：相对 `maps`+`/proc` dirfd、`fopen`、`__open_2`；主机单测 `npm run test:zygisk-filter`
- **隐藏页**：明确「过滤 ≠ 卸载模块」；抓包检查提示 umount 会没证；勿再把正常 App 塞进「不过滤白名单」当修复
- **轨 B（ZN Module）**：仅当 `zn_modules.txt` 有活动行且 so 已构建时打包；禁止空壳刷列表
- **路径指纹**：注入后 orphan staging；mountinfo 仍含 `modules/CertBridge` 时告警（Magic Mount），建议 `compatible` + `tmpfs_style=dev`

### English

- **Document**: Added [LSPosed modules] page to collect some ssl certificate related XP modules and vpn proxy related modules in the community
- **Install volume key**: `install/tools/volkey` (`EVIOCGRAB`) Install only the anti-volume system volume bar; clear with `install/`/`META-INF`/`customize.sh` after installation, do not enter the runtime module directory; default fallback `getevent`
- **Repair Zygisk Filter Error Normal App**: Anonymous executable pages are no longer removed from maps/smaps by default (which has caused flashback/network loss); only the path traces of this module are filtered. Optional `zn_hide_anon_exec=1`; tighten mount table path matching
- **Zygisk black and white list**: `zn_filter_mode=blacklist` (default, only blacklist filtering, empty = no filtering)\ | `whitelist` (in-list exemption, empty ≈ full machine); `zn_blacklist.txt`/`zn_whitelist.txt`; permanent exemption from capture
- **complementary reading meter leakage network path**: relative to `maps` + `/proc` dirfd, `fopen`, `__open_2`; host single test `npm run test:zygisk-filter`
- **hidden page**: explicitly "filter ≠ uninstall module"; grab packet check prompt umount will be invalidated; do not plug normal apps into the "do not filter list" when repairing
- **Track B (ZN Module)**: Packed only when `zn_modules.txt` has active rows and so is built; list of prohibited shell brushes
- **path fingerprint**: orphan staging after injection; alarm (Magic Mount) when mountinfo still contains `modules/CertBridge`, it is recommended that `compatible` + `tmpfs_style=dev`

## v5.0.3

### 中文

- **双日志**：拆分 `install.log`（仅新安装清空）与 `runtime.log`（每次 post-fs 清空）；WebUI 合并展示，清空按钮只清 runtime
- **隐藏登记**：同一路径不再 bind 后与 after_inject 各登一次；ksud/SuSFS 失败记下 stderr；「已存在」视为成功
- **卸载路径登记**：BakaSU 同步写入 `ksud umount-config`（开机可重载、管理器标持久）；不再创建 `susfs4ksu` 配置目录，若未安装该模块则清理误留的 `/data/adb/susfs4ksu`；已登记路径改读 ksud 列表（不依赖误建的 susfs4ksu 目录）
- **卸载清理**：`uninstall.sh` 补清 ksud umount / umount-config、SuSFS try_umount.txt、NoHello 托管块；仍需重启才能去掉 cacerts 脚本 bind / Magic Mount
- **隐藏页切 Tab**：完整 status 改后台落盘轮询，离开隐藏页即 abort，避免堵 WebUI 桥
- **隐藏页探测体验**：探测中显示「正在探测…」而非「无助手」；本 boot 缓存 hide status；登记路径写入模块状态并展示
- **SuSFS try_umount CLI**：上游 v2 已弃用 `add_try_umount`、改走官方 `ksud kernel umount`；探测到无该子命令时跳过并只打 DEBUG（非登记失败）

### English

- **dual log**: split `install.log` (new installation only) and `runtime.log` (each post-fs emptying); WebUI merge display, empty button only clear runtime
- **Hidden registration**: After the same path is no longer bind, log in once with after_inject; ksud/SuSFS failure Note stderr; "already exists" is considered successful
- **uninstallation path registration**: BakaSU synchronously writes to `ksud umount-config` (bootable and reloadable, persistent manager mark); no longer creates `susfs4ksu` configuration directory, if the module is not installed, clean up the left `/data/adb/susfs4ksu`; the registered path changes to the ksud list (does not rely on the mistakenly built susfs4ksu directory)
- **uninstall cleanup**: `uninstall.sh` cleanup ksud umount/umount-config, SuSFS try_umount.txt, NoHello managed blocks; still need reboot to remove cacerts script bind/Magic Mount
- **Hidden page switch Tab**: Full status Change the background tray polling, leave the hidden page to abort, avoid blocking the WebUI bridge
- **Hidden page probe experience**: probe shows "probe in progress..." instead of "no assistant"; this boot caches hide status; registers path to write module status and displays
- **SuSFS try_umount CLI**: Upstream v2 deprecated `add_try_umount`, changed to official `ksud kernel umount`; skipped and only played debug when no such subcommand was detected (non-registration failed)

## v5.0.2

### 中文

- **切 Tab**：去掉整表预热（曾堵死主线程）；一点即换页 + main 上盖 Loading；仅按需挂载当前页；完整 status 改隐藏页再拉
- **kernel_umount 探测**：热路径去掉慢的 `feature list`；`na` 不缓存（刷新可重探）；`--live` 清 feat 缓存；兼容 `kernel_umount`/`KernelUmount`/id=1
- **SuSFS 探测**：去掉 `ksud` 帮助假阳性；用 `gzip`/`toybox` 读 config.gz；认 `CONFIG_KSU_SUSFS`、`ksu_susfs` 通信、合法版本文件；阴性不缓存以免漏检
- **ksud umount 探测收紧**：去掉对 `usage` 等帮助词的匹配，改为子命令/feature 实义特征
- **隐藏助手探测减负**：status 各贵重探测只跑一次并 boot 缓存；SuSFS 廉价路径优先；文案由「已检测到」改为「可用 / 已安装 / Root 自带」等
- **首页更快可交互**：首屏只用 `status --quick`；完整 status / 日志延后；无 runtime 缓存时乐观展示已应用证书；稳定态不再一进页就 `--live`
- **kernel_umount**：对应管理器「内核级卸载 / Kernel umount」（SukiSU/ReSukiSU/KSU-Next 等 feature id=1）；探测认 feature get；页面改显示「内核级卸载」
- **热更新清探测缓存**：避免同 boot 内仍显示热更前的「未探测到内核级卸载」

### English

- **switch Tab**: remove the entire table preheating (blocked the main thread); change the page one point + main cover Loading; mount the current page only as needed; change the full status to hide the page and pull
- **kernel_umount probe**: hot path removes slow `feature list`; `na` does not cache (refreshable); `--live` clears feat cache; compatible with `kernel_umount`/`KernelUmount`/id = 1
- **SuSFS detection**: remove `ksud` to help false positives; read config.gz with `gzip`/`toybox`; recognize `CONFIG_KSU_SUSFS`, `ksu_susfs` communication, legal version file; do not cache negative to avoid missing detection
- **ksud umount probe tightens**: removes the matching of help words such as `usage` and changes to subcommand/feature semantic features
- **Hidden Assistant Probe Reduction**: status Each valuable probe only runs once and is cached by boot; SuSFS cheap path is preferred; copywriting changed from "Detected" to "Available/Installed/Root included", etc.
- **Home Faster interactive**: the first screen only uses `status --quick`; full status/log delay; optimistic display of applied certificates when there is no runtime cache; stable state `--live` no longer enters the page
- **kernel_umount**: corresponding manager "Kernel level uninstall/Kernel umount" (SukiSU/ReSukiSU/KSU-Next etc. feature id = 1); probe and confirm feature get; page changes to display "Kernel level uninstall"
- **hot update clean probe cache**: Avoid displaying "kernel level uninstallation not detected" before hot update in the same boot

## v5.0.1

### 中文

- **升级保留配置**：安装开始即快照外置 `user.conf` / 旧模块 conf；默认安装升级回填 `mount_mode`、开关与行为向键；预留 `CERTBRIDGE_CONF_RESET_BELOW`（默认 0，暂不触发）
- 隐藏助手探测与隐藏挂载协助开关解耦

### English

- **upgrade reserved configuration**: snapshot external `user.conf`/old module conf as soon as installation starts; default installation upgrade backfill `mount_mode`, switch and behavior direction keys; reserved `CERTBRIDGE_CONF_RESET_BELOW` (default 0, not triggered yet)
- Hidden Assistant Detection and Hidden Mount Assist Switch Decoupling

## v5.0.0

### 中文

- **Zygisk 挂载过滤**：过滤 mountinfo/mounts、maps/smaps；弱化 map_files readlink，默认不需要，按需安装
- **Zygisk smaps 过滤修复**：按 VMA 整段丢弃（首行+Size/Rss 字段），避免检测 App 解析残缺 smaps 闪退；hooks 内吞掉 C++ 异常
- **Zygisk 匿名可执行映射**：maps/smaps 隐藏 `[anonymous]` / 无名可执行页（PLT 跳板痕迹），保留 `[anon:…]` 等 ART 标签
- **SuSFS 探测**：以内核为准（`/proc/config.gz` / `ksu_susfs show version`），不依赖管理器模块；隐藏协助由本模块直接 `ksud`/`ksu_susfs` 登记

### English

- **Zygisk mount filter**: filter mountinfo/mounts, maps/smaps; weaken map_files readlink, not required by default, install on demand
- **Zygisk smaps filtering repair**: discard by VMA whole paragraph (first line + Size/Rss field), avoid detecting App parsing missing smaps flashback; swallow C + + exceptions in hooks
- **Zygisk anonymous executable mapping**: maps/smaps hide `[anonymous]`/unnamed executable page (PLT springboard trace), keep art tags such as `[anon:…]`
- **SuSFS detection**: subject to the kernel (`/proc/config.gz`/`ksu_susfs show version`), independent of the manager module; hidden assistance is registered directly by this module `ksud`/`ksu_susfs`

## v4.3.1

### 中文

- **WebUI 性能**：首屏 `status --quick`；证书开关不再全量刷新且简介后台写；切语言用 startTransition
- **多语言**：首页信任态 / 流水线 / 环境卡 / 日志空态等硬编码中文接入 i18n

### English

- **WebUI performance**: First screen uses `status --quick`; cert toggles no longer full-refresh and write the prop in the background; language switch uses startTransition
- **Multi-language**: Hard-coded Chinese on home trust state / pipeline / env card / empty log state wired into i18n

## v4.3.0

### 中文

- **国际化**：共享 `locales/` 文案；WebUI i18next；安装/简介跟随系统语言（非中英回落英语）
- **首屏**：仅品牌字 + 细进度条，去掉「正在加载」文案与大转圈
- **安装询问**：音量键提示改为短句
- **仓库整理**：`scripts/` / `tools/` / `docs-dev/` / `legacy/`；changelog 中英双文件

### English

- **Internationalization**: Shared `locales/` copy; WebUI i18next; install/prop follow system language (non-zh/en fall back to English)
- **Splash screen**: Brand wordmark + thin progress bar only; remove "Loading" copy and large spinner
- **Install prompts**: Volume-key tips shortened to brief lines
- **Repo layout**: `scripts/` / `tools/` / `docs-dev/` / `legacy/`; dual Chinese/English changelog files

## v4.2.2

### 中文

- **产物后缀**：32 位 ARM 包由 `*_arm.zip` / `CertBridge_arm.zip` 改为 `*_arm32.zip` / `CertBridge_arm32.zip`（armeabi-v7a）；`OPENSSL_ABIS=arm` 仍兼容
- **待重启提示**：证书开关 / 挂载模式 / 跳过 system / 路径风格等改回与开机生效快照一致时，清除「待重启」状态与主页提示
- **CI**：Release 的版本号改为高于发版时最新的 CI 版本号

### English

- **Artifact suffix**: 32-bit ARM zips renamed from `*_arm.zip` / `CertBridge_arm.zip` to `*_arm32.zip` / `CertBridge_arm32.zip` (armeabi-v7a); `OPENSSL_ABIS=arm` still supported
- **Pending-reboot banner**: Clear pending-reboot state and home tip when cert toggles / mount mode / skip-system / path style again match the boot-applied snapshot
- **CI**: Release versionCode must be above the latest CI versionCode at publish time

## v4.2.1

### 中文

> 为了减小模块体积，从 **4.2.1** 开始按架构分包
>
> 多数人一般安装 `arm64` 架构的模块即可，模拟器虚拟机请自行选择合适的架构

- **按架构分包**：完整版默认 4 包 `*_arm64.zip` / `*_arm.zip` / `*_x86.zip` / `*_x64.zip`；另有 lite。`updateJson` / ci-dist 默认 `CertBridge_arm64.zip`。旧式合包 `PACKAGE_FAT=1` → `*_fat.zip`
- **证书开关（简化）**：关=只写 `user.conf`；开=本地有证或按**与安装相同**的 App 路径导入；证书常驻 `/data/adb/certbridge/addon-sources/`
- **CLI**：入口安装到 `/data/adb/certbridge/cb`（模块外）
- **WebUI**：首屏内联 loading + 主题色，CSS 先于 JS，先进壳层再拉 status；更多页拆「外观」「挂载与注入」并支持「显示隐藏页」；统一底部抽屉动画；Toast / 开关交互与底栏 Tab 稳定性改进
- **文档重写**：按当前模块能力重写使用手册
- **CI / 工程**：Node 24；同提交改 Web 时打包门控；`INPUT_DIGEST` 去重；Lint 并行 web/shell/tooling；发版可晋升 ci-dist；接入 `setup-ndk-clang`；Lint/Format 覆盖 Python / Java / C/C++（有 native 时）

## v4.2.0

### 中文

> 解决了春秋检测词条：Found ksu/免解设备
>
> 如果依然还有该检测词条，请检查是否使用了其它 mount 模块

- **冷门实验默认痕迹最少**：`boot_bind_zygote` / `boot_multi_apex` / `service_probe` 默认均为 `0`；证书异常时再在「冷门实验」打开兼容项。升级若已有旧值会保留
- **开机加速（不改双模式）**：无残留跳过 detach；generation 用轻量 source 指纹 + 整目录拷贝；当前 ns 已是 init 则不再 nsenter pid1；`late_inject=0` 绑定时去掉可见性/整库探测只留 mount --bind
- **冷门实验语义补齐**：`boot_multi_apex=0` 在 14+ 仅主 APEX（跳过 `@版本` 与 system）；`late_inject=0` 时 service 自动不退避、不 heal。打开 `boot_multi_apex=1` 仍完整走双模式目标列表
- **开机加速（此前）**：APEX/`@版本` 共用同一 tmpfs 层；`generation_source_busy` 不扫全机 `/proc`；无热会话跳过 hot unmount；detach 重试收敛
- **冷门实验子页**：强注 / 晚注入 / 上述三项收入「隐藏 → 冷门实验」
- **晚注入开关**：`late_inject`（默认关）
- **CLI 友好化**：`cb help` / 缩写 / 统一 `get`/`set`
- **外部目录收敛**：热更新等到 `/data/adb/certbridge/`
- **进一步减少开机痕迹**：`late_inject=0` 时跳过整库 cksum、orphan 不进 zygote、状态默认只核 init

## v4.1.2

### 中文

- **装了隐藏但关着**：不再每次注入无谓 `hide_clear_applied`；仅当存在本模块残留状态时才清理（更接近「未安装」）

## v4.1.1

### 中文

- **关闭 hide_allow 即时卸登记**：清 try_umount.txt / NoHello 的同时对已知 cacerts 路径执行 `ksud kernel umount del`（不 wipe 全表）

## v4.1.0

### 中文

- **减轻晚注入 / KSU 误伤**：service 命名空间阶段默认不再二次 nsenter zygote/init（boot 已注入）；仅当 mountinfo 看不到本模块 bind 时才补注 zygote
- **隐藏探测更省**：`hide_allow=0` 时 status 不再执行 `ksud` / `ksu_susfs`；开启后按 boot 缓存探测结果，避免每次刷新拉起
- **强注抓包 App 开关**：`force_bind_capture`（默认关）。开启后命名空间注入会再次 bind Reqable/ProxyPin（旧行为），开着「卸载模块」也可能显示证书已安装；默认尊重卸载、不强注
- **NoHello 适配**：检测到 NoHello 时，`hide_allow=1` 会把 cacerts 写成 `/data/adb/nohello/umount` 的 `point` 规则（托管块）；Magisk 排除列表 / APatch 排除修改决定对哪些 App umount，分工同 KSU
- **修复兼容模式不尊重 KSU 卸载模块**：post-fs 过早探测失败不再整轮缓存；先写入 `susfs4ksu/try_umount.txt` 供 post-mount/boot-completed 重登记；有 `ksu_susfs`/`ksud` 即尝试当场登记；service 晚注入后再强制登记一次
- **KSU-Next kernel_umount**：登记前尝试 `ksud feature set kernel_umount 1`（特性关闭时即使有路径也不会卸）；按 mountinfo 实况补登记；隐藏页展示特性与 try_umount.txt 路径
- **hide_allow 当场登记**：开启隐藏协助或 `hide_reregister` 立即写 try_umount / 调 ksud，验证卸载只需强停 App，不必为此反复重启
- **开关不堵 UI**：`hide_allow` / `force_bind_capture` 只同步写 conf 并立刻返回；SuSFS/ksud 登记与抓包 App 补绑放后台；WebUI 乐观更新 + 延迟刷新实况

## v4.0.0

### 中文

- **挂载隐藏协助组件**：安装时可带上隐藏协助脚本；WebUI「隐藏」页用已有开关控制是否在注入 / 热挂载成功后登记 umount 路径（`hide_allow`）
- **不强制 SuSFS**：有 SuSFS / KernelSU umount 时自动配合登记；没有也能正常用证书。Magisk 等可继续搭配 Shamiko、ZygiskNext 等做进程侧卸载隐藏
- **登记时机更完整**：开机注入成功会登记；轻量 Magic 挂载、热挂载的多个证书目标也会登记；仅成功绑定的目标才写入，避免误报「已登记」
- **先探测再登记**：登记前检查设备是否具备对应 umount 能力；隐藏页实况可看到是否已登记、是否检测到 SuSFS 等
- **可选开机持久化**：若本机已有 susfs4ksu 配置目录，成功登记后写入其列表，方便开机后再次生效；关闭隐藏开关时会去掉本模块写入的路径
- **卸载与热挂载路径清理**：覆盖默认 `/dev/.fs`*、`/mnt/.ca*` 以及历史 `/dev/.cb*` 等临时层，减少残留
- **文案与文档**：隐藏说明、截图、WebUI 指引与配置注释对齐当前默认临时路径
- **尊重「卸载模块」**：开机命名空间注入不再强注 Reqable / ProxyPin，避免二次 bind 盖掉 KSU 已卸的挂载；抓包 App 继承 Zygote，开卸载时由 try_umount 剥离
- **下载更新交互动画**：下载 / 写入 / 安装分阶段进度；默认柔和进度条、精简扫描条、控制台 ASCII 条，三套主题各自样式

## v3.0.0

### 中文

- **WebUI**：使用 React 全面重构模块 webui
- **更新通道**：正式（Pages）与 CI（`ci-dist`），可检测下载，CI 可选 jsDelivr，支持无人值守刷入；
- **是否挂载 system**：支持设置 Android 14+ 是否挂载 system（`experimental_14_system`）；
- 刷新复核走 `status --live`；注入失败展示可读原因；
- **模块免重启热更新**：已安装且启用时，若本次未改 `system/`、`sepolicy.rule`、`zygisk/`，刷入后可热切换模块目录并重跑注入，无需重启；首次安装、模块禁用、或上述路径有变更时仍提示重启；失败则回退标准更新流程（保留 `update` 标记）
- **CI**：Package Module 推送 `ci-dist`（`update.json` + zip）；Build Web 只出 artifact 并串联重打包；停用 `dist-web` 作为更新通道
- **文档 / 工程**：新增 [WebUI 使用说明](/guide/webui) 与双通道、分支说明；补齐 lint / husky；修复文档站死链与打包校验问题；修复部分管理器（如 SukiSU）桥接偏晚导致 WebUI 无法执行 shell

## v2.3.1

### 中文

- 增强对 Android 14+ 的隐藏能力，消除更多挂载痕迹，默认不再挂载 `/system/etc/security/cacerts`
- 实验配置 `experimental_14_system`（`auto` / `skip`，**默认 `skip`**）：Android 14+ 下对**两种挂载模式均生效**；默认跳过 system、只脚本注入 APEX；设为 `auto` 则按挂载模式处理 system。需要 system 叠 addon 请用正式模式 `magic` 并设 `auto`。改 `certs.conf` 或 `cb set_experimental_14_system` 后需重启
- 挂载模式文档补充 Android 7–13 / 14+ 行为对照；说明完整兼容在 `auto` 时会在 `/system/etc/security/cacerts` 留下整库 bind，可改用轻量 Magic 或保持默认 `skip`
- 挂载策略由 `mount_mode` 与实验项正交组合；模块简介兼容范围更新为 Android 7–17

## v2.3.0

### 中文

- 开机注入更稳：状态校验失败会退避重试并延迟自愈；改过开关后按新配置重建证书集
- 切换挂载模式时清理 staged 叠层；DER 证书导入走快路径，减少导入失败
- 新增 `cb` / `status --live` / `verify` 等 CLI，便于终端核对注入与信任库状态
- 模块脚本按域拆分到 `bin/lib/`，并为 Magisk 环境补齐 shebang，避免安装后无法执行
- 降低注入层特征：默认临时路径 `/dev/.fs*`，注入后拆除临时挂载点；热挂载标记改为 `.sess`
- 新增 `quiet_prop`（默认开）：管理器列表保持中性简介，不写 emoji 运行状态；需要时可用 `cb set_quiet_prop 0` 打开动态简介
- CI / 文档：适配拆分后的 vanilla Web 构建与 FAQ 死链；同步打包脚本；补充开机状态假阴性说明

## v2.2.1

### 中文

- 修复软重启后仍可能继续注入已关闭证书的问题（如关掉 ProxyPin 后仍报注入失败 / 挂载残留）
- WebUI：证书开关已关但旧证尚未卸掉时，会提示「仍在生效（重启后移除）」
- Action 改为只读仪表盘（适配 SukiSU 约 10s 脚本超时），去掉易被掐断的音量键长操作
- CI：Release 拆为 build / publish / post；Web 构建与 `dist-web` 发布分离；共用 Node 安装 action

## v2.2.0

### 中文

- 修复 KernelSU 越狱模式软重启后状态不更新：软重启不换内核 `boot_id`，原先会跳过证书集重建并卡住「待重启」/旧缓存；现用 `boot-epoch` 区分用户态周期，并允许同 boot 重建待生效配置

## v2.1.0

### 中文

- 新增挂载模式：`compatible`（默认，完整兼容 / 运行时 bind）与 `magic`（轻量 Magic Mount，仅叠 addon）
- 自定义安装增加音量键选择挂载模式；默认安装固定完整兼容
- WebUI「更多」可切换挂载模式，并说明 Magisk / KernelSU 与挂载元模块关系
- 开机注入与热挂载的临时层改到 `/data/local/tmp/sys-ca-merge{,-hot}`，降低 mountinfo 中的模块路径暴露
- 发版时自动将 `changelog.md` 的 `Unreleased` 提升为版本号；文档站两份 changelog **不含 Unreleased**
- 发版约定见 `docs-dev/RELEASE.md`

## v2.0.0

### 中文

- 证书来源重构：不再内置 Reqable，优先从已安装 App 自动导入；ProxyPin 优先 App，未检测到且安装时选了 ProxyPin 则使用模块内置证书；检测到 HttpCanary、ADGuard 等依次询问是否导入为自定义证书
- WebUI 证书名称从证书 subject（CN/O）自动解析，支持点击展开详情（主题、颁发者、有效期、指纹等）；自定义证书同样显示可读名称
- 模块结构再梳理：证书域拆为探测 / 解析 / 来源；安装编排独立为 `install_flow`；`common.sh` 按 install / runtime 场景按需加载
- 内置多架构静态 OpenSSL，解决刷入环境无 openssl 导致 App 证书无法导入的问题；安装日志输出导入诊断与证书目录结果
- 安装时按设备 ABI 只保留一份 OpenSSL，删除其余架构，设备占用约从 28MB 降到约 7MB
- 发布 zip 默认只打入 arm + arm64（覆盖真机）；模拟器可设 `OPENSSL_ABIS=all` 打入 x86/x64
- 新增 **Lite** 版：用约 8KB 的 `cbx509` dex 替代内置 OpenSSL；打包同时产出完整版与 `*_lite.zip`（完整版仅含 OpenSSL，不含 dex）
- 修复 Magisk 解压后二进制无执行位时，内置 OpenSSL 在 chmod 前被 `-x` 误判为不可用
- 修复证书显示名写入 applied 列表后，校验仍按三列解析导致 checksum 永远不匹配、状态误报「注入失败」
- 全新品牌图标：色底版用于模块列表 / 文档导航，浮动标区分深浅主题用于文档 Hero
- WebUI 顶栏与「关于」页接入品牌图标，浮动标随浅色 / 深色主题自动切换；发布包同步打入 `icon.png`

## v1.2.0

### 中文

- 模块脚本按功能拆分到 `bin/lib/`，`common.sh` 仅作加载入口
- Action 增加实用功能：音量上刷新状态，音量下进入菜单，可免重启挂载/卸载用户区与存储卡临时 CA；并优化音量键每轮独立计时，降低漏键与连按才响应
- 为 APEX 与 system 信任库分别建立临时挂载层，按目标路径设置 SELinux 后再绑定到命名空间；放宽带 MCS 类别机型的上下文比对，避免误拒证书层准备
- 提升开机注入稳定性：不再在 post-fs 过早判定失败，命名空间注入改为覆盖 Zygote 与相关应用（避免全量扫描导致 service 挂起）；绑定已成功时内容/归属检查失败只记日志、不再 umount 回滚，并取消 bind 后 `remount,ro`（修复「证书可见但抓包仍失败 / 断网」）
- 开机注入结果写入运行时状态缓存，WebUI 与模块简介只读缓存并取消后台轮询；修复简介被开机服务覆盖、状态卡住「注入中 / 检测中」等问题
- 模块显示名改为「证书桥」；列表简介改为 `[大状态|子状态] 说明`（如 `[✅运行正常|已挂载:2] 当前生效：Reqable、ProxyPin`；emoji 后无空格，括号内 `|` 不加空格），括号外必有说明，仅首次未运行时展示模块定位；开关、导入、热挂载后同步刷新

## v1.1.1

### 中文

- 修复 Android 14+ 仅注入 APEX、未覆盖 system 路径导致 Reqable 等检测「证书未安装」的问题；现同时运行时绑定 APEX 与 system
- 开机后命名空间注入扩展到抓包 App 与已运行应用，避免 Settings 能看到证书但抓包 TLS 仍失败 / 断网（注：自 v1.2.0 起改为仅关键命名空间，不再扫全机应用）
- 临时热挂载会合并已启用的永久 addon，且同样覆盖 APEX / system 双路径
- 重做普通深色配色与卡片层次；莫奈深色改为跟随系统色相 / MD3 token，不再与固定深色共用一套写死色值
- 移除深色顶栏浅色状态栏条，改为依赖 `color-scheme` 与 theme-color 同步状态栏

## v1.1.0

### 中文

- 移除持久化系统 CA 基线与 `system/cacerts` 覆盖目录，改为每次开机从当前 system / Conscrypt APEX 信任库生成完整证书集
- 生成阶段校验证书数量、复制结果、附加证书校验和及 SELinux 上下文；任一步失败都保留系统原始信任库
- Android 7–13 注入 system，Android 14+ 注入 Conscrypt APEX；挂载增加所有权校验、只读重挂载、失败回滚和关键命名空间复核
- 永久证书配置改为重启后生效；自定义 CA 支持 PEM / DER、有效期与 `CA:TRUE` 校验，并自动处理 subject hash 冲突
- 新增可选的用户凭据区与存储卡证书免重启挂载，临时会话按来源和挂载身份安全卸载，不修改系统文件
- 安装脚本支持音量键选择默认或自定义方案，可分别启用 Reqable、ProxyPin、WebUI 和免重启热挂载
- WebUI、CLI 与 Action 增加待重启、注入失败及临时会话状态；未安装可选组件时自动隐藏或降级对应功能
- 加强写锁、目录权限、日志轮转、Root 环境识别与发布包完整性检查

## v1.0.2

### 中文

- 紧急修复 KernelSU Magic Mount 将系统 CA 目录遮蔽为仅剩 Reqable、ProxyPin 两张证书的问题
- 紧急修复运行时证书合并失败后系统信任库为空、导致 TLS 连接及抓包断网的问题
- 恢复系统 CA 基线方案，始终以“完整系统基线 + 模块证书”生成挂载内容
- 安装时至少捕获 10 张系统 CA 才允许继续，基线缺失时中止安装
- Android 14+ APEX 与传统 system 路径分别从系统基线生成 tmpfs
- 增加 PID 1、Zygote 与系统设置进程的注入日志

## v1.0.1

### 中文

- 项目更名为证书桥（CertBridge），模块显示名调整为「系统 CA 证书」
- 移除持久化系统 CA 基线抓取，改为每次注入时现场读取并增量合并系统信任库
- 模块目录仅保存需要追加的证书，重启后挂载自动消失，不修改系统分区
- 保留证书数量安全检查，系统信任库异常时拒绝执行覆盖挂载
- 优化深色模式文字与状态栏对比度，修复莫奈取色下无法切换深色模式
- 增加打赏码、酷安主页和四张 WebUI 预览截图
- WebUI「关于」页面新增在线使用文档入口
- 项目文档、安装路径、构建产物及更新地址同步适配 CertBridge
- 发版时自动同步 `package.json`、`package-lock.json` 与模块版本号
- 更新日志支持手写优先、缺失时自动生成，并可直接在文档站查看
- 更新日志与模块 ZIP 同步部署到 GitHub Pages，改善更新检查与下载体验

## v1.0.0

### 中文

- 首次发布系统 CA 证书模块与 KernelSU WebUI
- 内置 Reqable / ProxyPin CA，支持独立开关与自定义证书
- 支持 Android 7–16；Android 14+ APEX Conscrypt 注入
- WebUI 提供概览、证书管理、日志和显示选项
