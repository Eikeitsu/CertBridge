# Configuration & mount modes

Most users should adjust settings in the [WebUI](/en/guide/webui). This page is the full key/value and mount-strategy reference for advanced users and automation scripts. For reading and writing settings from the command line, see the [CLI](/en/reference/cli).

## Configuration files

The path prefix defaults to `/data/adb/modules/CertBridge/`. Persistent user switches are saved to `/data/adb/certbridge/user.conf`.

| File                          | Purpose                                                                  |
| ----------------------------- | ------------------------------------------------------------------------ |
| `config/certs.conf`           | Module config template and active switches. `user.conf` takes precedence |
| `config/zn_blacklist.txt`     | Zygisk filter blacklist (`zn_filter_mode=blacklist`)                     |
| `config/zn_whitelist.txt`     | Zygisk filter whitelist (`zn_filter_mode=whitelist`)                     |
| `config/install-profile.conf` | Component profile written at install time (read-only)                    |
| `data/state/`                 | Runtime cache, hide-assistance state, and FolkPatch registration records |

## Full `certs.conf` key table

### Base and certificate switches

| Key              | Default  | Description                                                                                             |
| ---------------- | -------- | ------------------------------------------------------------------------------------------------------- |
| `schema_version` | `4`      | Config schema version, used to decide upgrade migration                                                 |
| `reqable`        | `1`      | Enable the Reqable CA synced from the app                                                               |
| `proxypin`       | `1`      | Enable the ProxyPin CA. The app's certificate is used first, with the bundled fallback if none is found |
| `hot_allow`      | `1`      | Allow WebUI / CLI to start no-reboot hot mounts (requires the component)                                |
| `quiet_prop`     | `0`      | `0` = the module list shows dynamic status and a certificate summary; `1` = keep a neutral description  |
| `ui_lang`        | `system` | Language for the UI and the module description: `system` \| `zh-CN` \| `en`                             |

### Mount modes and the Android 14–18 strategy {#mount-modes}

Switch in a custom installation or in WebUI **More → Mount & inject**. **Requires a reboot to take effect.**

| Mode                                | Android 7–13                                                         | Android 14–18 (default `experimental_14_system=skip`)                                               |
| ----------------------------------- | -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| **Full compatibility** `compatible` | The script merges the whole store and binds it to the system cacerts | The script binds the **APEX**, and skips the system path by default                                 |
| **Lite Magic** `magic`              | Overlays addons onto `system/` only through Magic Mount              | The script binds the **APEX**. When `experimental_14_system=auto`, it also overlays the system path |

- **Full compatibility (default)**: does not rely on a Magic Mount meta-module. The module's `system/` directory stays empty, so an empty directory cannot shadow the whole store.
- **Lite Magic**: writes only the enabled addon `hash.N` files into the module's `system/etc/security/cacerts/`. Magisk can usually overlay them directly. Under KernelSU or APatch, if the manager replaces the entire directory and the system CAs suddenly drop, causing widespread TLS failures, immediately switch back to `compatible` and reboot.

#### Magic Mount meta-modules {#magic-mount-meta}

A "meta-module" is the manager-side mount engine that overlays the module's `system/` onto the system partition. It is unrelated to hiding helpers such as SuSFS, NoHello, or ZygiskNext.

| Root solution      | Full compatibility `compatible`         | Lite Magic `magic`                                                                                   |
| ------------------ | --------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Magisk             | The script binds, no meta-module needed | Built-in overlay usually works                                                                       |
| KernelSU family    | The script binds, no meta-module needed | Depends on a meta-module or kernel overlay. Replacing the whole directory can break system libraries |
| APatch / FolkPatch | The script binds, no meta-module needed | Depends on Folk Mount or a meta-module. If something goes wrong, switch back to full compatibility   |

#### `experimental_14_system` and `tmpfs_style`

| Key                      | Values                                | Default | Description                                                                                                                                                 |
| ------------------------ | ------------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `experimental_14_system` | `skip` \| `auto`                      | `skip`  | Android 14+ only. `skip` = only handle the APEX to reduce traces. `auto` = also handle the system path according to `mount_mode`                            |
| `tmpfs_style`            | `dev` \| `mnt` \| `short` \| `legacy` | `dev`   | Style of the temporary merge directory (`/dev/.fs*`, `/mnt/.ca*`, `local/tmp`, and the historical `sys-ca-merge*`). **This does not replace umount hiding** |

### Hiding and Zygisk filter

These take effect once the corresponding component is installed:

| Key                 | Default                                                    | Description                                                                                                                      |
| ------------------- | ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `hide_allow`        | `0` by default install / `1` when chosen in custom install | When on, automatically registers ksud / SuSFS / NoHello / FolkPatch umount rules                                                 |
| `zn_hide_allow`     | `1` when chosen in custom install                          | Enable the Zygisk mount-trace filter                                                                                             |
| `zn_filter_mode`    | `blacklist`                                                | `blacklist` (only filters listed apps; empty = filter nothing) \| `whitelist` (listed apps are exempt; empty ≈ the whole device) |
| `zn_hide_anon_exec` | on unless set                                              | For matched targets, hides `[anonymous]` trampoline maps by default. Set to `0` to turn it off                                   |

### Advanced experiments (all off by default)

To keep traces to a minimum, these are all off by default. Enable them only when certificates do not take effect on a specific device:

| Key                  | Default | Description                                                                                                            |
| -------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------- |
| `force_bind_capture` | `0`     | `1` = forcibly re-bind Reqable / ProxyPin in each namespace. By default, the "unmount module" setting is respected     |
| `late_inject`        | `0`     | `1` = scan again after `boot_completed` and re-bind app namespaces (leaves more traces)                                |
| `boot_bind_zygote`   | `0`     | `1` = actively nsenter zygote at boot. By default, only init is bound                                                  |
| `boot_multi_apex`    | `0`     | `1` = mount against the full dual-mode target list (including `@version`). By default, 14+ binds only the primary APEX |
| `service_probe`      | `0`     | Only effective when `late_inject=1`. `1` = enable backoff verification and delayed self-healing                        |

## Zygisk blacklist and whitelist file format

- One package name per line (a `:process-suffix` is supported)
- Lines starting with `#` are comments; blank lines are ignored
- Capture apps are permanently exempt in both modes
- After editing, **force-stop the related apps** for the change to take effect. See [Mount hiding & anti-detection](/en/guide/hide#zygisk-mount-filter)
