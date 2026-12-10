---
title: "Changelog"
---

## v5.2.1

- **Optimize AdGuard**: Only upgrade Personal to system-customized from the user library `0f4ed297.*`; do not install Intermediate on behalf of the user; hot mounting still prohibits Intermediate from entering the system.
- **Root Identification**: Adapt APatch branch _**Aster**_ (`me.yuki.aster`) and _**FolkPatch**_ (`me.yuki.folk`); and identify KernelSU branch _**FinaSU**_ (`me.yuki.fina`); remove the trailing path `/` before umount registration
- **Hidden Assistance**: Write-only/Clear kernel umount table; clean up redundant code
- **Certificate Preset**: Added HTTPGlass (`com.nutiverse.httpglass` / `Download/HTTPGlass-Root-CA.crt`), VNET (`com.vnet.tech` / `CA.pem`); Installation scan and one-click import via WebUI are available

## v5.2.0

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

- **KernelSU Next module banner**: `module.prop` Add `banner=banner.png`, package into the root directory background image (manager module card background)
- **KernelSU Modules manifest**: Add `module.yaml` to repository root (`assetPattern` points to `CertBridge_*_arm64.zip`)
- **Repair Found KSU Return to**: Retract the detection that will amplify the trace - status no longer runs ksud/SuSFS CLI when `hide_allow=0`; `detect_root_impl` only reports the Root category; default does not execute `ksud -V` (requires `CERTBRIDGE_PROBE_KSUD=1`); Action only uses the large category; `--quick` skips flavor. Also reduce the startup nsenter: status check when `late_inject=0` read mountinfo; orphan/generation_busy less ns; hide registration default does not sweep zygote

## v5.1.1

- **Documentation**: [LSPosed Module] Added membership module (Fuck for VIP/NewHookVip) description - its "extension" often contains the same kind of capabilities as SSL bypass and VPN detection
- **Zygisk filtering robustness (so)**: non-target process `DLCLOSE` dumpstore; target process preserves so. mountinfo/mounts**scrubbing path literals, keeps the entire row**(no longer deleting row tearing mount id). hooks exception**fail-open**; rewrite readlink target to benign path (no longer `ENOENT`). Updating `zygisk/*.so` will take effect after **restarts**
- **hook target default collection springboard maps**: "Do not hide anonymous pages by default" was changed to —— Hide `[anonymous]` executable pages from maps/smaps by default after the blacklist hit (PLT springboard; smaps are still discarded by the entire VMA); anonymous `00:00 0` executable pages are only hidden ≤ 4MiB. Explicit `zn_hide_anon_exec=0` can be closed. Force stop the app after changing the list

## v5.1.0

- **Document**: Added [LSPosed modules] page to collect some ssl certificate related XP modules and vpn proxy related modules in the community
- **Install volume key**: `install/tools/volkey` (`EVIOCGRAB`) Install only the anti-volume system volume bar; clear with `install/`/`META-INF`/`customize.sh` after installation, do not enter the runtime module directory; default fallback `getevent`
- **Repair Zygisk Filter Error Normal App**: Anonymous executable pages are no longer removed from maps/smaps by default (which has caused flashback/network loss); only the path traces of this module are filtered. Optional `zn_hide_anon_exec=1`; tighten mount table path matching
- **Zygisk black and white list**: `zn_filter_mode=blacklist` (default, only blacklist filtering, empty = no filtering)\ | `whitelist` (in-list exemption, empty ≈ full machine); `zn_blacklist.txt`/`zn_whitelist.txt`; permanent exemption from capture
- **complementary reading meter leakage network path**: relative to `maps` + `/proc` dirfd, `fopen`, `__open_2`; host single test `npm run test:zygisk-filter`
- **hidden page**: explicitly "filter ≠ uninstall module"; grab packet check prompt umount will be invalidated; do not plug normal apps into the "do not filter list" when repairing
- **Track B (ZN Module)**: Packed only when `zn_modules.txt` has active rows and so is built; list of prohibited shell brushes
- **path fingerprint**: orphan staging after injection; alarm (Magic Mount) when mountinfo still contains `modules/CertBridge`, it is recommended that `compatible` + `tmpfs_style=dev`

## v5.0.3

- **dual log**: split `install.log` (new installation only) and `runtime.log` (each post-fs emptying); WebUI merge display, empty button only clear runtime
- **Hidden registration**: After the same path is no longer bind, log in once with after_inject; ksud/SuSFS failure Note stderr; "already exists" is considered successful
- **uninstallation path registration**: BakaSU synchronously writes to `ksud umount-config` (bootable and reloadable, persistent manager mark); no longer creates `susfs4ksu` configuration directory, if the module is not installed, clean up the left `/data/adb/susfs4ksu`; the registered path changes to the ksud list (does not rely on the mistakenly built susfs4ksu directory)
- **uninstall cleanup**: `uninstall.sh` cleanup ksud umount/umount-config, SuSFS try_umount.txt, NoHello managed blocks; still need reboot to remove cacerts script bind/Magic Mount
- **Hidden page switch Tab**: Full status Change the background tray polling, leave the hidden page to abort, avoid blocking the WebUI bridge
- **Hidden page probe experience**: probe shows "probe in progress..." instead of "no assistant"; this boot caches hide status; registers path to write module status and displays
- **SuSFS try_umount CLI**: Upstream v2 deprecated `add_try_umount`, changed to official `ksud kernel umount`; skipped and only played debug when no such subcommand was detected (non-registration failed)

## v5.0.2

- **switch Tab**: remove the entire table preheating (blocked the main thread); change the page one point + main cover Loading; mount the current page only as needed; change the full status to hide the page and pull
- **kernel_umount probe**: hot path removes slow `feature list`; `na` does not cache (refreshable); `--live` clears feat cache; compatible with `kernel_umount`/`KernelUmount`/id = 1
- **SuSFS detection**: remove `ksud` to help false positives; read config.gz with `gzip`/`toybox`; recognize `CONFIG_KSU_SUSFS`, `ksu_susfs` communication, legal version file; do not cache negative to avoid missing detection
- **ksud umount probe tightens**: removes the matching of help words such as `usage` and changes to subcommand/feature semantic features
- **Hidden Assistant Probe Reduction**: status Each valuable probe only runs once and is cached by boot; SuSFS cheap path is preferred; copywriting changed from "Detected" to "Available/Installed/Root included", etc.
- **Home Faster interactive**: the first screen only uses `status --quick`; full status/log delay; optimistic display of applied certificates when there is no runtime cache; stable state `--live` no longer enters the page
- **kernel_umount**: corresponding manager "Kernel level uninstall/Kernel umount" (SukiSU/ReSukiSU/KSU-Next etc. feature id = 1); probe and confirm feature get; page changes to display "Kernel level uninstall"
- **hot update clean probe cache**: Avoid displaying "kernel level uninstallation not detected" before hot update in the same boot

## v5.0.1

- **upgrade reserved configuration**: snapshot external `user.conf`/old module conf as soon as installation starts; default installation upgrade backfill `mount_mode`, switch and behavior direction keys; reserved `CERTBRIDGE_CONF_RESET_BELOW` (default 0, not triggered yet)
- Hidden Assistant Detection and Hidden Mount Assist Switch Decoupling

## v5.0.0

- **Zygisk mount filter**: filter mountinfo/mounts, maps/smaps; weaken map_files readlink, not required by default, install on demand
- **Zygisk smaps filtering repair**: discard by VMA whole paragraph (first line + Size/Rss field), avoid detecting App parsing missing smaps flashback; swallow C + + exceptions in hooks
- **Zygisk anonymous executable mapping**: maps/smaps hide `[anonymous]`/unnamed executable page (PLT springboard trace), keep art tags such as `[anon:…]`
- **SuSFS detection**: subject to the kernel (`/proc/config.gz`/`ksu_susfs show version`), independent of the manager module; hidden assistance is registered directly by this module `ksud`/`ksu_susfs`

## v4.3.1

- **WebUI performance**: First screen uses `status --quick`; cert toggles no longer full-refresh and write the prop in the background; language switch uses startTransition
- **Multi-language**: Hard-coded Chinese on home trust state / pipeline / env card / empty log state wired into i18n

## v4.3.0

- **Internationalization**: Shared `locales/` copy; WebUI i18next; install/prop follow system language (non-zh/en fall back to English)
- **Splash screen**: Brand wordmark + thin progress bar only; remove "Loading" copy and large spinner
- **Install prompts**: Volume-key tips shortened to brief lines
- **Repo layout**: `scripts/` / `tools/` / `docs-dev/` / `legacy/`; dual Chinese/English changelog files

## v4.2.2

- **Artifact suffix**: 32-bit ARM zips renamed from `*_arm.zip` / `CertBridge_arm.zip` to `*_arm32.zip` / `CertBridge_arm32.zip` (armeabi-v7a); `OPENSSL_ABIS=arm` still supported
- **Pending-reboot banner**: Clear pending-reboot state and home tip when cert toggles / mount mode / skip-system / path style again match the boot-applied snapshot
- **CI**: Release versionCode must be above the latest CI versionCode at publish time

## Earlier

English entries above cover recent releases. Full older history remains in the Chinese changelog (`changelog.md` / docs site).
