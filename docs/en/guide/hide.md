# Mount hiding & anti-detection

CertBridge uses **bind mounts** to attach the merged CA store to the system trust-store path. For banking, payment, games, and risk-control apps, the detection side may find mount traces in `mountinfo`, path signatures, or trust-store contents.

CertBridge offers two optional capabilities. They **do not replace each other, and can be used together**:

- **Kernel / manager-side unmount (hide assistance `hide_allow`)**: registers the certificate mount paths in the root's unmount table, so apps in the "unmount modules / exclude modifications" list no longer see those mounts.
- **In-process read filtering (Zygisk mount-trace filter `zn_hide_allow`)**: without unmounting anything, removes this module's traces from `mountinfo` and `maps` as read by the target process.

::: warning Red line for capture: read this first
For a certificate to take effect, the process has to see the bind on the cacerts path. If you enable **Unmount module / DenyList umount / Exclude modifications** for an app:

- **For the capture tool (Reqable, ProxyPin, and so on)**: the tool shows **"Root certificate not installed"**.
- **For the target app being captured**: the app cannot see the capture CA, so it **loses network or shows certificate errors** as soon as you start capturing.

**Correct approach**: only enable unmount for apps that need to evade detection and are **not part of the current capture**. Keep the capture tool and the captured target off the list.
:::

## Hide assistance (automatic umount path registration)

| Installation         | Components installed    | `hide_allow` default                                        |
| -------------------- | ----------------------- | ----------------------------------------------------------- |
| Default installation | **Installed**           | **Off** (`0`). Enable it on the WebUI Hide page at any time |
| Custom installation  | Optional via volume key | **On** (`1`) when checked. Can be turned off on the WebUI   |

When `hide_allow` is on, each successful injection on boot or hot mount automatically detects the hide channels available on this device and registers the cacerts paths actually mounted (including APEX paths on Android 14+). When you turn the switch off or uninstall the module, the paths this module registered are cleared immediately. **Other modules' rules are not cleared.**

::: tip How to verify
After enabling hide assistance or editing the root's unmount list, you only need to **force-stop the detecting app and reopen it**. You do not need to reboot each time.
:::

## Guide by root solution

### KernelSU family (official / SukiSU Nova / FinaSU / BakaSU / KSU-Next)

1. In the manager, enable **Unmount module** only for apps that need to evade detection. Make sure **kernel-level umount** is on in the manager settings.
2. **Never** enable Unmount module for Reqable, ProxyPin, or the captured targets.
3. Turn on **mount-hide assistance (`hide_allow`)** on the CertBridge WebUI Hide page.
   - **SuSFS is not required.** If `ksud` kernel umount is available, the module writes directly to the kernel umount table. If SuSFS / `susfs4ksu` is also present, the module cooperates with it in parallel.
   - **APEX isolation**: after boot completes, the module detaches the APEX mount from init and keeps only the private mount on the zygote side. It then re-registers the paths with `MNT_DETACH` (flags `2`), which further reduces exposure in `/proc/1/mountinfo`.
4. If mounts look wrong after a soft reboot, do a **cold reboot** to verify the baseline.

### APatch family (official / FolkPatch / Aster)

Choose the path that matches your branch:

- **FolkPatch (recent versions)**:
  1. Enable **Mount Cleanup** in FolkPatch's settings.
  2. Turn on `hide_allow` on the CertBridge WebUI Hide page (or tap "Re-register now"). The module calls `apd mount-cleanup save` to write the certificate mount paths into `/data/adb/ap/UmountPATH`. The file takes plain paths only, with no comment lines.
  3. When you turn off hide assistance or uninstall the module, CertBridge removes only the paths it registered and keeps any other paths you added manually.
- **APatch / Aster with NoHello**:
  1. Enable **Exclude modifications** only for apps that need to evade detection. Never add the capture chain.
  2. Install **NeoZygisk / ReZygisk / ZygiskNext** plus **NoHello**. After you turn on `hide_allow`, CertBridge automatically writes managed `point` rules to `/data/adb/nohello/umount`. The exclude list decides which apps are unmounted.

### Magisk (official / Alpha / Kitsune)

1. Magisk has no official path-level umount CLI, and the built-in DenyList alone cannot remove the cacerts mounts injected by the script.
2. Recommended: **ZygiskNext / ReZygisk / NeoZygisk** plus **NoHello** (or Shamiko and similar). Put only the app you want to hide from in the exclude list, never the capture chain.
3. After you turn on `hide_allow`, the module writes the cacerts paths into NoHello `point` rules and creates the `umount_persist` marker.

## Zygisk mount-trace filter (optional component) {#zygisk-mount-filter}

**Not installed by default.** Choose it in a custom installation. It requires Zygisk to be enabled on the device. When selected, `zn_hide_allow` is on by default.

### How it differs from "unmount module"

- **Unmount module (umount)**: really removes the certificate mount from the target process. Detection sees no mount, but that process can no longer use the capture CA.
- **Zygisk filter**: **does not remove the mount and keeps the CA.** In the target process, it only erases path literals that point to this module from `mountinfo` / `mounts` / `maps` / `smaps` / `readlink`. Whole lines are kept to avoid breaking the mount graph and crashing apps. By default it also hides `[anonymous]` trampoline pages for matched targets (disable with `zn_hide_anon_exec=0`).

### Blacklist and whitelist modes

You can switch modes on the WebUI Hide page and pick apps from the list. Force-stop the target app after changes.

| Mode                    | File                      | Rule                                                                                                                |
| ----------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| **Blacklist (default)** | `config/zn_blacklist.txt` | **Only apps on the list are filtered.** An empty list filters no apps (recommended)                                 |
| **Whitelist**           | `config/zn_whitelist.txt` | **Apps on the list are not filtered; everything else is.** An empty list filters the whole device, so use with care |

Capture apps are always exempt in both modes, so they are never affected. Processes that are not on the list automatically `DLCLOSE` the .so.

## Advanced experiments (all off by default)

To keep traces to a minimum, these compatibility switches are all off by default. **If capture works normally, do not touch them.** Only when a few special devices show certificate problems, try them from the WebUI Hide → Advanced experiments page:

- **Force-bind capture apps (`force_bind_capture`)**: attempts a forced bind even if the capture tool has the unmount module enabled. Not recommended. The correct fix is to disable unmount for the capture tool.
- **Late injection (`late_inject`)**: scans again after `boot_completed` and re-binds app namespaces.
- **Bind zygote at boot (`boot_bind_zygote`)**, **multiple APEX targets (`boot_multi_apex`)**, and **post-boot verification self-heal (`service_probe`)**.

For the exact key names and behavior of every experiment, see [Configuration & mount modes](/en/reference/config).
