# Command-line CLI

With root access in a terminal (`adb shell` or `su`), you can call the module CLI directly. The recommended entry point is the fixed path outside the module, `/data/adb/certbridge/cb` (it does not modify `system/bin`):

```bash
/data/adb/certbridge/cb help
/data/adb/certbridge/cb status
```

The in-module entry `/data/adb/modules/CertBridge/bin/cb` is also kept for compatibility.

## Common commands

| Command / alias                                     | Purpose                                                                                                              |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `help` / `-h` `[topic]`                             | Show help. Topics: `set` / `get` / `status` / `hot` / `hide` / `aliases`                                             |
| `status` / `st` `[--live \| --quick]`               | Show runtime status. `--live` re-checks and writes back the cache; `--quick` reads quickly                           |
| `verify` / `v`                                      | Same as `status --live`                                                                                              |
| `get` / `g` `<key>`                                 | Read a single config key                                                                                             |
| `set` `<key> <value>`                               | Write config with parameter validation and side effects                                                              |
| `toggle` / `t` `reqable\|proxypin` `0\|1`           | Toggle a built-in certificate source                                                                                 |
| `sync_apps` / `sa`                                  | Re-sync built-in certificate sources from installed apps                                                             |
| `list_custom` / `ls`                                | List custom certificates                                                                                             |
| `list_applied_fps` / `lf`                           | List the fingerprints currently in effect                                                                            |
| `cert_info` / `info` `<target>`                     | Show certificate subject, issuer, validity period, and fingerprints                                                  |
| `install_custom` / `ic` `<b64>`                     | Import a custom certificate (called by the WebUI)                                                                    |
| `import_app_preset` / `ip` `<preset>`               | Import a capture-app preset: `httpcanary` / `adguard` / `charles` / `mitmproxy` / `pcapdroid` / `httpglass` / `vnet` |
| `remove_custom` / `rm` `<file>`                     | Delete a custom certificate                                                                                          |
| `hot_mount` / `hm` `user\|sd\|all` `[path]`         | Start a no-reboot temporary hot mount                                                                                |
| `hot_unmount` / `hu`                                | Cleanly unmount the current hot-mount session                                                                        |
| `set_hide_allow` / `hide` `0\|1`                    | Turn mount-hide assistance on or off                                                                                 |
| `hide_reregister` / `hr`                            | Re-register umount paths immediately (ksud / SuSFS / NoHello / FolkPatch)                                            |
| `set_zn_hide_allow` / `zn` `0\|1`                   | Turn the Zygisk mount-trace filter on or off                                                                         |
| `set_zn_hide_anon_exec` / `zna` `0\|1`              | Turn hiding of the anonymous trampoline maps of hooked targets on or off                                             |
| `set_zn_filter_mode` / `znm` `blacklist\|whitelist` | Switch the Zygisk blacklist / whitelist mode                                                                         |
| `get_zn_blacklist` / `gzb`                          | Read the Zygisk blacklist                                                                                            |
| `set_zn_blacklist` / `szb` `<b64>`                  | Write the Zygisk blacklist                                                                                           |
| `get_zn_whitelist` / `gzn`                          | Read the Zygisk whitelist                                                                                            |
| `set_zn_whitelist` / `szn` `<b64>`                  | Write the Zygisk whitelist                                                                                           |
| `set_ui_lang` `system\|zh-CN\|en`                   | Switch the UI and module description language                                                                        |

::: info Deprecated commands
`reinject` / `sync` are deprecated and always report that a reboot is required. After changing a permanent setting, reboot to apply it. For temporary testing, use `hot_mount` / `hot_unmount`.
:::

## Keys for `cb set`

```bash
/data/adb/certbridge/cb set <key> <value>
# Full list
/data/adb/certbridge/cb help set
```

| Key                                                                                             | Values                                |
| ----------------------------------------------------------------------------------------------- | ------------------------------------- |
| `mount_mode`                                                                                    | `compatible` \| `magic`               |
| `experimental_14_system`                                                                        | `auto` \| `skip`                      |
| `tmpfs_style`                                                                                   | `dev` \| `mnt` \| `short` \| `legacy` |
| `quiet_prop` / `hot_allow` / `hide_allow` / `zn_hide_allow` / `zn_hide_anon_exec`               | `0` \| `1`                            |
| `zn_filter_mode`                                                                                | `blacklist` \| `whitelist`            |
| `force_bind_capture` / `late_inject` / `boot_bind_zygote` / `boot_multi_apex` / `service_probe` | `0` \| `1`                            |
| `reqable` / `proxypin`                                                                          | `0` \| `1`                            |

For what each key means, see [Configuration & mount modes](/en/reference/config).

## Common examples

```bash
CB=/data/adb/certbridge/cb

$CB status --live          # Re-check injection status now
$CB set mount_mode compatible
$CB toggle reqable 1
$CB sync_apps              # Re-sync root certificates from the apps
$CB hm user                # Temporarily mount user-store certificates without a reboot
$CB hu                     # End the temporary session
$CB hide 1                 # Turn on hide assistance
$CB hr                     # Re-register umount paths now
```
