# Install, upgrade & uninstall

::: tip Download
Official installation packages are published only on GitHub Releases:

**[https://github.com/Eikeitsu/CertBridge/releases](https://github.com/Eikeitsu/CertBridge/releases)**

This documentation site provides instructions only and does not host installation packages.
:::

## Requirements

- **Android**: 7.0 to 18 (API 24+). On Android 14 and later, injection goes through the Conscrypt APEX automatically.
- **Root solution**:
  - **Magisk** (official / Alpha / Kitsune)
  - **KernelSU** (official / SukiSU Nova / FinaSU / BakaSU / KernelSU-Next / MKSU / RKSU)
  - **APatch** (official / FolkPatch / Aster / APatch-Next)
- **WebUI**: requires a root manager that supports module web pages (the KernelSU family, the APatch family, MMRL, WebUI-X, and similar)

## Which package to download

Most people only need to remember three rules:

1. **Phones (arm64)**: download `CertBridge_v*_arm64.zip`. This is the recommended default, and online updates also point to this package.
2. **Other architectures**: `*_arm32.zip`, `*_x86.zip`, or `*_x64.zip`.
3. **Smallest size only**: `CertBridge_v*_lite.zip` (about 8 KB `cbx509` dex, no OpenSSL).

| File                      | Contents                                         | Suitable for                                                                               |
| ------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| `CertBridge_v*_arm64.zip` | Full: arm64 OpenSSL + matching Zygisk components | **Default**, most modern phones                                                            |
| `CertBridge_v*_arm32.zip` | Full: armeabi-v7a OpenSSL                        | 32-bit ARM devices                                                                         |
| `CertBridge_v*_x86.zip`   | Full: x86 OpenSSL                                | x86 emulators                                                                              |
| `CertBridge_v*_x64.zip`   | Full: x86_64 OpenSSL                             | x86_64 emulators                                                                           |
| `CertBridge_v*_lite.zip`  | Lite: `cbx509` dex, no OpenSSL                   | Size-sensitive setups. Some Recovery-based flows may have limited app-certificate scanning |

::: info Switching between full and Lite
Full and Lite packages share the module id `CertBridge`. **Do not install both.** To switch, flash the other package over the existing one.
:::

## Flashing and volume-key choices

1. Flash the zip in your root manager.
2. When the log prompts you, press a volume key **within 20 seconds** to choose the installation mode. A dedicated key-capture tool is used during installation so the system volume bar does not pop up.
3. **Reboot** the device after flashing.

### Default installation (Volume Up / timeout)

Suitable for most users. It works out of the box and leaves the fewest traces by default.

| Component / option        | Default behavior                                                                                                          |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Reqable / ProxyPin        | Scans installed apps for root certificates automatically. ProxyPin falls back to the bundled certificate if none is found |
| WebUI                     | Installed                                                                                                                 |
| Hot mount (no reboot)     | Installed                                                                                                                 |
| Mount-hide assistance     | **Component installed**, but `hide_allow` is **off by default**. You can enable it at any time on the WebUI Hide page     |
| Zygisk mount-trace filter | **Not installed** (most setups rely on the root's built-in umount instead)                                                |
| Mount mode                | Fixed to **Compatible**. It does not rely on Magic Mount meta-modules                                                     |

### Custom installation (Volume Down)

You are asked about each choice in order: Reqable, ProxyPin, WebUI, hot mount, mount-hide assistance, **Zygisk mount-trace filter** (if you choose it, `zn_hide_allow` is on by default and Zygisk must be enabled), and mount mode (Compatible / Lite Magic).

If HttpCanary, AdGuard, PCAPdroid, HTTPGlass, or VNET is detected, you are also asked whether to import it as a custom certificate.

::: tip Unattended installation
If the file `/data/adb/certbridge/install_auto` exists when you flash, the volume-key wait is skipped and the default installation is used. The file is deleted afterwards. The WebUI one-tap update also uses this mechanism.
:::

## The manager Action button

Since v2.2.1, the **Action** button in the module manager is a **read-only status panel**. Some managers time out script actions after about 10 seconds, so the button now only prints the current root, mount status, and active certificate summary. It no longer runs long interactive operations. To change settings or start hot mounts, use the [WebUI](/en/guide/webui) or the [CLI](/en/reference/cli).

## Online updates and no-reboot hot update

### Stable and CI channels

- **Stable channel**: by default, `updateJson` points to the stable release on this documentation site (the arm64 full build).
- **CI channel**: in WebUI **More → Updates** you can switch to the CI channel to try the latest test builds first.

### No-reboot hot update

When the module is already installed and enabled, and the new version **does not change** `system/`, `sepolicy.rule`, or `zygisk/`, overwrite-flashing automatically attempts a **no-reboot hot update**. The WebUI and command-line scripts take effect immediately.

A reboot is still needed for: a first installation, a disabled module, switching the Zygisk component or mount mode, or when the hot update falls back to the standard update flow.

### What an upgrade keeps

Overwrite upgrades automatically snapshot and keep your core switches, mount mode, custom certificates, and list files. Installed components (such as the WebUI or the Zygisk filter) follow the choices made in the current flash.

## Uninstalling the module

After uninstalling CertBridge in your root manager, you **must reboot the device once**.

The uninstall script removes the umount rules this module registered (ksud / SuSFS / NoHello / FolkPatch) and ends any hot-mount session. To avoid breaking the layers of other certificate modules, the permanent boot-time CA mounts are cleared at reboot.
