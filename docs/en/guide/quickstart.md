# Quick start

**CertBridge** is a system CA injection module for Magisk / KernelSU / APatch that supports **Android 7–18**. Its job is simple: **put your capture root certificate into the Android system trust store**, so most apps trust the traffic you capture, without modifying system partitions.

## What CertBridge does and does not do

| It does                                                                                | It does not                                                                                             |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Merge and write capture CAs into the system / APEX trust store on every boot           | Provide the capture proxy itself (use it together with Reqable, ProxyPin, HTTPGlass, and similar tools) |
| Sync or one-tap import root certificates from popular capture tools                    | Bypass **SSL pinning (certificate pinning)** inside apps. See [LSPosed & unpinning](/en/guide/lsposed)  |
| Provide mount-hiding assistance for each root solution, plus an optional Zygisk filter | Modify SELinux policy files or permanently change system partitions                                     |
| Provide a WebUI and no-reboot hot mounts                                               | Manage VPN routing for app clones                                                                       |

## First capture in about 3 minutes

### Step 1: generate the root certificate in your capture tool first

Before flashing, open your capture tool (Reqable, ProxyPin, HTTPGlass, VNET, PCAPdroid, and so on) once so it creates its local root certificate.

- **Reqable / ProxyPin**: open the app to generate the root. CertBridge finds and imports it during installation.
- **HTTPGlass / VNET / PCAPdroid / HttpCanary**: export the certificate in the app. After flashing, you can also use the one-tap presets on the WebUI **Certificates** page.
- **AdGuard**: install both certificates into the user store in AdGuard first. See [Certificates · AdGuard dual-CA rules](/en/guide/certs#adguard).

### Step 2: download and flash the module

Go to [GitHub Releases](https://github.com/Eikeitsu/CertBridge/releases), download the zip for your architecture (most phones use `CertBridge_v*_arm64.zip`), and flash it in your root manager:

- During flashing you get a **20-second volume-key prompt**. If you are new to this, press **Volume Up** (or wait for the timeout) to use the **default installation**.
- **Reboot the phone** after flashing.

For package selection and custom installation, see [Install, upgrade & uninstall](/en/guide/install).

### Step 3: confirm the certificate is active

After the reboot, check any one of these:

1. **Open the WebUI.** In your manager's module list, tap **CertBridge → WebUI** (KernelSU, SukiSU Nova, FinaSU, FolkPatch, APatch, MMRL, and so on). The home page status should read **"Running normally"** and list your certificate names.
2. **Check the module description** in the module list. By default it shows the number of active certificates and their names.
3. **Open your capture tool.** For example, in Reqable's certificate management, the root should show a green **"Installed"** status, and its fingerprint should match the one in the WebUI.

### Step 4: start capturing (avoid the most common pitfalls)

Before you start capturing, check these three points:

1. **Do not enable unmount for the capture chain.** The capture tool (Reqable, ProxyPin, and so on) and **the target app you are capturing** must both have "Unmount module / DenyList umount / Exclude modifications" **turned off**. Otherwise they cannot see the capture CA in the system trust store.
2. **Re-sync after regenerating a certificate.** If you tapped "regenerate certificate" in Reqable or ProxyPin, tap **Refresh & verify** on the WebUI home page, then reboot.
3. **If the capture tool says installed but some apps still lose network,** this is usually not a CertBridge problem. The target app is using **SSL pinning**. See [LSPosed & unpinning](/en/guide/lsposed).

::: info Banking, payment, and other high-security apps
Banking, payment, and similar financial apps usually have several layers of protection: strict certificate pinning, native or custom TLS stacks, mutual authentication, proxy and environment detection, and more. **A system root certificate alone is not enough to capture them.** When these apps fail or lose network, the cause is the app's own security policy, **not a CertBridge module fault**. Please also stay within your legal and compliance boundaries.
:::

## Where to go next

- Importing certificates from other capture tools, the AdGuard dual-CA setup, or trying a certificate without a reboot → [Certificates & hot mount](/en/guide/certs)
- Avoiding mount detection in risk-control apps → [Mount hiding & anti-detection](/en/guide/hide)
- The WebUI pages and daily operations → [WebUI guide](/en/guide/webui)
- Network loss, "unknown app", or clone capture problems → [FAQ](/en/guide/faq)
