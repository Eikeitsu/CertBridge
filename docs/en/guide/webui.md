# WebUI guide

The CertBridge WebUI handles certificate management, status checks, mount hiding, and online updates. You do not need to type commands.

## How to open it

1. When flashing, choose the **default installation** (or check WebUI in a custom installation), then reboot.
2. In a root manager that supports module WebUI (KernelSU, SukiSU Nova, FinaSU, BakaSU, FolkPatch, Aster, APatch, MMRL, WebUI-X, and so on), open the module list and tap **CertBridge → WebUI**.

::: warning "No bridge detected"?
The WebUI relies on the shell bridge injected by your root manager, so it cannot be opened in an ordinary phone browser. Magisk users can use **MMRL** or **WebUI-X**.
:::

## Screenshots

|                   Home                   |                 Certificates                  |
| :--------------------------------------: | :-------------------------------------------: |
| ![Home](/screenshots/webui-overview.svg) | ![Certificates](/screenshots/webui-certs.svg) |

|                Log                 |                 Hide                 |                 More                 |
| :--------------------------------: | :----------------------------------: | :----------------------------------: |
| ![Log](/screenshots/webui-log.svg) | ![Hide](/screenshots/webui-hide.svg) | ![More](/screenshots/webui-more.svg) |

## What each page does

The bottom navigation bar shows **Home · Certificates · Log · More** by default. When the mount-hide assistance and/or Zygisk filter component is installed, a **Hide** tab appears. The **Unlock** tab is hidden by default and can be enabled under **More → Navigation**, which also controls whether the Hide tab is shown.

### 1. Home (trust status overview)

It answers one question: **is the system trust store active right now?**

- **Status area**: a large status line such as "Running normally", "Pending reboot", or "Injection error", with a summary of the active certificates.
- **Key metrics**: enabled certificates, custom certificates, and system baseline counts at a glance.
- **Refresh & verify**: syncs the latest certificates from Reqable and ProxyPin, runs a live status check (`status --live`), and reloads the custom list.
- **Environment details (collapsible)**: device model, Android version, root solution and branch (such as SukiSU Nova, FinaSU, or FolkPatch), mount mode, and module version.

### 2. Certificates (import and manage)

- **Built-in sources**: toggle Reqable and ProxyPin. Tap a card to view and copy its fingerprint and validity period.
- **Custom certificates**: upload PEM / DER files, import presets (HTTPGlass, VNET, PCAPdroid, HttpCanary, AdGuard), and delete certificates.
- **No-reboot hot mount**: when the hot-mount component is installed, mount or cleanly unmount certificates from the user store or shared storage here.

### 3. Log (two logs for troubleshooting)

The module splits logs into two files and shows them merged here:

- **`install.log`**: records installation and upgrades. Only cleared on a fresh install.
- **`runtime.log`**: records injection, merging, and hide registration on each boot. Reset on every boot. The "Clear log" button only clears the runtime log.

You can filter by level and search for keywords such as `inject:`, `generation:`, or `hide:`. When injection fails, the page shows a readable reason and a suggestion.

### 4. Hide (anti-detection and experiments)

Available only when the hide-assistance or Zygisk filter component is installed:

- **Live hide status**: the hide assistants detected on this device (SuSFS, ksud, NoHello, FolkPatch Umount, ZygiskNext, and so on) and the umount paths already registered.
- **Hide assistance switch**: a one-tap `hide_allow` toggle. It returns as soon as the config is saved, and registration or cleanup runs in the background. A "Re-register now" button is also available.
- **Zygisk mount-trace filter**: shown only when the Zygisk component is installed. Switch between blacklist and whitelist modes, and pick target packages from the installed apps list. Force-stop the target app after changes.
- **Advanced experiments**: all off by default to keep traces minimal. Enable them only when a specific device has certificate problems.

For how these pieces fit together, see [Mount hiding & anti-detection](/en/guide/hide).

### 5. More (appearance, mounting, and updates)

- **Appearance and theme**:
  - **Three UI styles**: **Default** (large status cards), **Compact** (dense information panels), and **Console** (monospace text and table style). You can switch at any time.
  - **Color and language**: light, dark, or follow the system; four accent colors (Teal / Steel blue / Amber / Ink); and language switching between follow system, Simplified Chinese, and English.
- **Navigation**: controls whether extra entries such as the Hide tab appear in the bottom bar, to avoid crowding.
- **Mount & inject**: switch the mount mode (Compatible / Lite Magic), choose whether to skip the system on Android 14+, and set the temporary-layer path style.
- **Online updates**: switch between the **stable** and **CI** channels, check for updates, and download and flash from within the app.
- **About**: module version, the installed component profile, and links to the documentation and the open-source repository.

### 6. Unlock (capture enhancement, optional)

Hidden by default. Enable it under **More → Navigation**. It stores the master switch and the list of target apps that need relaxed SSL validation.

**Note**: this module does not include an unpinning engine. In-process unpinning requires a separate LSPosed unpinning module (see [LSPosed & unpinning](/en/guide/lsposed)). This page only saves the configuration, shows whether an LSPosed framework was detected, and lists the steps.
