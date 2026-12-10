# FAQ

Find your problem by the symptom you see. To change settings, use the [WebUI](/en/guide/webui). For terminal operations, see the [CLI](/en/reference/cli).

## Installation and startup

### Nothing happens after flashing, or the capture tool still reports errors?

Check these five steps in order:

1. **Reboot the phone** once. A first install, or a change to a permanent certificate switch, requires a reboot.
2. Open the WebUI home page and confirm the large status reads **"Running normally"** (not "Pending reboot" or "Injection error").
3. **Force-stop** the capture tool and the target app you are capturing, then reopen them.
4. Tap **Refresh & verify** once on the home page, or run this in a terminal:

   ```bash
   /data/adb/certbridge/cb status --live
   ```

5. If it still fails, open the WebUI **Log** page and search for `inject:` or `generation:` to find the specific error and its suggestion.

### The WebUI won't open, or says no bridge is detected?

1. Make sure you chose the **default installation** (or checked WebUI in a custom installation).
2. It must be opened in a root manager that supports module WebUI (the KernelSU family, the APatch family, MMRL, or WebUI-X). It cannot be opened directly in an ordinary phone browser.

### There is no Hide tab in the bottom navigation?

There are two possible causes:

1. You skipped mount-hide assistance during installation and did not install the Zygisk filter. Reflash the same version and select it. The default installation already includes hide assistance.
2. You turned off the Hide tab under **More → Navigation**. Turn it back on there.

### Flashing says "no app certificates found", but Reqable or ProxyPin is installed?

This is common on **Android 14+ (including 17 and 18)** when the manager flashes inside an isolated mount namespace:

1. Open Reqable or ProxyPin once first to confirm it has generated its root certificate inside the app. Newer Reqable builds may name the file `reqable-ca.crt`. CertBridge recognizes both old and new names.
2. After rebooting, open the WebUI and tap **Refresh & verify**, or run `/data/adb/certbridge/cb sync_apps`. You can also upload the PEM file exported from the app on the **Certificates** page.

### The WebUI looks abnormal right after reboot, but goes back to normal after a few seconds?

The system namespaces may still be initializing during boot. Wait a few seconds, or tap **Refresh & verify** once, and it returns to normal.

## Capture and certificates

### Reqable says "root certificate not installed", or the network drops as soon as I start capturing? {#root-cert-missing}

First check whether **root hiding removed the certificate mount**:

| Symptom                                                     | Most common cause                                                                        |
| ----------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| The capture tool says the root certificate is not installed | Unmount module / DenyList umount / Exclude modifications is enabled for the capture tool |
| The target app loses network or shows certificate errors    | Unmount is enabled for the **captured target app**                                       |

**Fix**: turn off unmount for Reqable / ProxyPin **and** for the captured target app. Force-stop and try again. See [Mount hiding & anti-detection](/en/guide/hide).

### The home page looks normal, but capturing still shows certificate errors?

**The most common cause: the root certificate the capture app is using differs from the fingerprint CertBridge injected.**

- If you tapped "regenerate certificate" in Reqable or ProxyPin, go back to the WebUI, tap **Refresh & verify** once, and **reboot**.
- To verify: on the WebUI **Certificates** page, expand the certificate to see its fingerprint, then compare it character by character with the fingerprint shown in the capture app.
- Remember the difference: a "user certificate" is not the same as a "system certificate". CertBridge writes to the system / APEX trust store.

### Reqable's capture list only shows "Unknown app"? {#reqable-unknown-app}

In newer Reqable versions, **Enhanced mode** is part of the VIP features. Without VIP or with Enhanced mode off, traffic attribution often shows "Unknown app". **This is unrelated to CertBridge**, because injecting the system CA does not affect how that screen attributes traffic. A community LSPosed module can help; see [LSPosed & unpinning · Coolapk community helper](/en/guide/lsposed#coolapk-helpers).

### AdGuard shows a certificate error, or Intermediate shows "Obsolete"? {#adguard-intermediate}

AdGuard 4.2+ uses a dual-certificate setup: the **Personal CA goes into the system trust store, and the Intermediate CA must stay in the user store**. First install both certificates into the user store in AdGuard, then use the CertBridge preset, which promotes only the Personal certificate. See [Certificates · AdGuard dual-CA rules](/en/guide/certs#adguard).

### The main-space Reqable shows installed, but the clone's Reqable shows not installed? {#clone-capture-cert-ui}

The main space and the clone each keep their own app data. They often generate **two root certificates with different fingerprints**. By default, CertBridge's `sync_apps` only syncs the **main space (user 0)**.

- **Simplest approach**: keep one root certificate in the main space. If the clone's Reqable can import the same certificate, import it there. Otherwise, use the main-space Reqable to capture the target apps in the clone.
- **If you must use the clone's Reqable**: export the root certificate the clone is currently using as PEM. Upload it on the WebUI **Certificates → Custom certificates** page, then **reboot**. Even when the subject matches, CertBridge auto-numbers it as `.0` / `.1`, so the certificates coexist without overwriting each other.

### The system CA is active, but some apps (such as Douyin, or banking and payment apps) still lose network? {#cert-pinning}

If both of these are true:

1. The capture tool's certificate page shows the root as green **"Installed"**;
2. The CertBridge WebUI status is normal, and its fingerprint matches the one in the capture tool;

but some apps still lose network, those apps use **SSL pinning (certificate pinning)** or their own TLS validation stack. They actively reject the man-in-the-middle certificate in the system trust store. This is especially true for **banking, payment, and other high-risk financial apps**, which often layer certificate pinning, native or custom TLS, mutual authentication, and proxy or environment detection. **A single system CA cannot solve this.** It is the app's own protection mechanism, **not a CertBridge failure**.

**Possible direction**: install an LSPosed module that targets SSL pinning (such as TrustMe, SSLBypass, or SSL Kill Switch), scope it only to the target app, and force-stop the app. For the module list and tips, see [LSPosed & unpinning](/en/guide/lsposed).

### Capture works for other apps, but a single app loses network when captured? {#whitelist-disconnect}

This is usually a single-app VPN or DNS forwarding issue in the capture tool, not a certificate problem.

**Users of ColorOS / OPPO app clones** often see this: capture works in the main space, but the clone's traffic never enters the tunnel because the system isolates `VpnService` from clones. You can switch to a Wi-Fi proxy, install the capture tool separately inside the clone, or try a community patch module. See [LSPosed & unpinning · Clones and VPN](/en/guide/lsposed#clone-vpn).

## Mounts and compatibility

### After flashing, many apps lose network and the system CA store seems to contain only a few certificates?

This mainly happens in **Lite Magic (`magic`)** mode. Some managers replace the whole `system/etc/security/cacerts/` directory and hide the original system CAs. Switch back to **Compatible (`compatible`)** immediately under WebUI **More → Mount & inject**, then reboot.

### On Android 14–18, some apps still don't trust the certificate?

The default configuration binds only the primary APEX and skips the system path (the fewest traces). If a particular device has compatibility problems, try these options one at a time under WebUI **Hide → Advanced experiments** or **More → Mount & inject**, rebooting to verify after each change:

1. Change Android 14+ "skip system" to `auto` (`experimental_14_system=auto`)
2. Enable multiple APEX targets (`boot_multi_apex=1`)
3. Enable binding zygote at boot (`boot_bind_zygote=1`) or late injection (`late_inject=1`)

### Can I install it together with other certificate mount modules?

Not recommended. When several modules modify the same `cacerts` directory, they can overwrite each other or cause unmount problems. Uninstall the other certificate modules first, reboot, and test again.

### The hot-mounted certificate disappeared after a reboot?

This is expected. Hot mount is a **temporary session that does not require a reboot**, and it is cleared on reboot. For a certificate you use long term, import it permanently under WebUI **Certificates → Custom certificates**, then reboot.
