# Certificates & hot mount

CertBridge can merge CA certificates from several sources into the system trust store. This page covers how to import, sync, and verify fingerprints, and how to trial a certificate temporarily without rebooting.

## Supported certificate sources

| Source                  | How it is obtained                                                                                                                          | When it takes effect               |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| **Reqable**             | Read automatically from the installed app (supports both the newer `reqable-ca.crt` and the older `reqable-root.crt`). No sample is bundled | Reboot after saving the switch     |
| **ProxyPin**            | Reads the installed app first. If none is found and the switch is on, uses the bundled fallback                                             | Reboot after saving the switch     |
| **One-tap presets**     | HttpCanary, PCAPdroid, HTTPGlass, VNET, AdGuard                                                                                             | Reboot after importing             |
| **Custom certificates** | Upload PEM / DER on the WebUI, or place files in the module's custom folder                                                                 | Reboot after importing             |
| **No-reboot hot mount** | Reads the Android user credential store or shared storage folders                                                                           | **Immediate**. Gone after a reboot |

## Importing from popular capture tools

### Reqable and ProxyPin (automatic sync)

1. Open Reqable or ProxyPin once first to confirm the root certificate was generated inside the app.
2. On the WebUI **Certificates** page, turn on the matching switch. If you regenerated the certificate earlier, tap **Refresh & verify** on the home page to sync again from the app.
3. **Reboot the phone**, then return to the capture tool and confirm the fingerprints match.

::: warning Reqable in a clone space shows "not installed"?
By default, CertBridge only syncs certificates from the **main space (user 0)**. If the Reqable in a clone generated its own root with a different fingerprint, it will show as not installed. The simplest fix is to use the same root certificate in the main space and the clone. Or export the clone's certificate as PEM and use **custom import**. CertBridge supports several certificates with the same subject coexisting, auto-numbered `.0` / `.1`. See [FAQ · Clone capture](/en/guide/faq#clone-capture-cert-ui).
:::

### HTTPGlass / VNET / PCAPdroid / HttpCanary (one-tap presets)

These tools are included in the installation scan and in the one-tap import presets on the WebUI Certificates page:

1. Export the root certificate in the app first. Common locations include `Download/HTTPGlass-Root-CA.crt`, `CA.pem`, and `PCAPdroid_CA.*`.
2. In WebUI **Certificates → Custom certificates → Import preset**, choose the matching tool for a one-tap import.
3. Reboot for the change to take effect.

For export paths and links for other tools, see the [Capture tools overview](/en/guide/related).

### AdGuard 4.2+ dual-CA rules {#adguard}

To stay compatible with Chrome Certificate Transparency (CT), AdGuard 4.2+ uses **two certificates**, and each must go in the right place:

| Certificate         | Correct location       | Notes                                                                                                      |
| ------------------- | ---------------------- | ---------------------------------------------------------------------------------------------------------- |
| **Personal CA**     | **System trust store** | Lets apps that do not trust user CAs have HTTPS filtered                                                   |
| **Intermediate CA** | **User store only**    | Chromium uses the user-store short path to bypass system-root CT. It must **not** go into the system store |

**Correct steps**:

1. In AdGuard's "HTTPS filtering → Security certificates", install **both certificates into the user trust store**.
2. Open the CertBridge WebUI **Certificates** page and use the AdGuard preset (or refresh the sync). The module only promotes the **Personal** certificate from the user store (`0f4ed297.*`) into the system custom area. It does **not** install or promote Intermediate.
3. Even with no-reboot hot mount (user store or `all` mode), CertBridge automatically skips AdGuard Intermediate so it never enters the system store and causes errors.

### Uploading a custom certificate manually (Charles / mitmproxy / self-signed CA)

1. Export the root certificate in **PEM** (`.crt` / `.pem` / `.cer`) or **DER** format.
2. Open WebUI **Certificates → Custom certificates**, tap upload, and select the file.
3. The module checks that it is a valid, unexpired CA certificate (`CA:TRUE`), extracts the subject name for display, and handles subject-hash collisions (`.0`, `.1`, and so on) automatically.
4. **Reboot the device** after saving.

::: tip Tap a certificate to view details
On the WebUI Certificates page, tap any built-in source or custom certificate to expand its subject, issuer, validity period, and **SHA-1 / SHA-256 fingerprints**. You can copy them with one tap to compare against your capture tool.
:::

## No-reboot hot mount (temporary trial) {#hot-mount}

If you only want to capture once and do not want to reboot, use the optional **hot mount** feature. It is included in the default installation. Make sure `hot_allow=1`.

### Supported sources

- **User credential store**: temporarily injects user certificates installed in system settings into the system trust store. AdGuard Intermediate is excluded automatically.
- **Shared storage folder**: scans common folders (such as `Documents/cacerts`) for certificate files. The CLI can also point to a custom folder.
- **All (`all`)**: merges the user store and shared storage together.

### Behavior

- Hot mount is **merged with the permanent certificates that are currently enabled**. It does not override your Reqable or ProxyPin.
- Tap **clean unmount** to revert the current temporary session without changing permanent settings.
- **Temporary sessions disappear after a reboot.** For long-term use, save the certificate permanently with custom import.
