# Capture tools overview

CertBridge only writes CAs into the **system trust store**. It does not provide a capture proxy itself. This page lists mainstream capture tools that work well with CertBridge and how their certificates are imported. For step-by-step instructions, see [Certificates & hot mount](/en/guide/certs).

If the system CA is active but some apps still lose network because of certificate pinning, see [LSPosed & unpinning](/en/guide/lsposed).

## Automatic sync and one-tap presets

| Tool           | Website / repo                                       | How CertBridge supports it                                                                                                                                                                              |
| -------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Reqable**    | [reqable.com](https://reqable.com)                   | Built-in automatic sync (supports `reqable-ca.crt` and `reqable-root.crt`). No sample is bundled                                                                                                        |
| **ProxyPin**   | [GitHub](https://github.com/wanghongenpin/proxypin)  | Built-in automatic sync. An optional bundled fallback is used if no app certificate is found                                                                                                            |
| **HTTPGlass**  | [httpglass.com](https://www.httpglass.com/android/)  | Installation scan + one-tap preset on the WebUI (`Download/HTTPGlass-Root-CA.crt`)                                                                                                                      |
| **VNET**       | [vnet-tech.com](https://www.vnet-tech.com/)          | Installation scan + one-tap preset on the WebUI (`CA.pem`: app directory first, then Download)                                                                                                          |
| **PCAPdroid**  | [GitHub](https://github.com/emanuele-f/PCAPdroid)    | Installation scan + one-tap preset on the WebUI (`files/cacert.pem` or `Download/PCAPdroid_CA.*`)                                                                                                       |
| **HttpCanary** | [GitHub](https://github.com/MegatronKing/HttpCanary) | Installation scan + one-tap preset on the WebUI, imported as a custom certificate                                                                                                                       |
| **AdGuard**    | [adguard.com](https://adguard.com)                   | Dual-CA support. Install both certificates into the user store in the app first. CertBridge promotes only **Personal** (`0f4ed297.*`) to the system store, and **Intermediate stays in the user store** |

## Other tools (manual PEM / DER upload)

For Charles, mitmproxy, Fiddler, Burp Suite, and other desktop or mobile proxy tools:

1. Export the root certificate in **PEM** or **DER** format and copy it to the phone.
2. Upload it on the WebUI **Certificates → Custom certificates** page, save it, then **reboot** for it to take effect.
3. For a temporary trial, you can also install the certificate in the user store or place it on shared storage, then use the [no-reboot hot mount](/en/guide/certs#hot-mount).

## Three reminders when capturing

- **User certificate ≠ system certificate**: on Android 7 and later, most apps do not trust user-store CAs, so the certificate has to be written into the system / APEX trust store.
- **Never enable unmount for the capture chain**: neither the capture tool nor the captured apps should be on the root's unmount or exclude list. Otherwise you get "root certificate not installed" or lost network. See [Mount hiding](/en/guide/hide).
- **Match fingerprints before you capture**: after regenerating a certificate, return to the WebUI, refresh the sync, and confirm the fingerprints match.
