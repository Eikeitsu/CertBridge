# 命令行 CLI

在具备 Root 权限的终端（`adb shell` / `su`）中可直接调用模块 CLI。推荐使用模块外固定入口 `/data/adb/certbridge/cb`（不修改 `system/bin`）：

```bash
/data/adb/certbridge/cb help
/data/adb/certbridge/cb status
```

模块内入口 `/data/adb/modules/CertBridge/bin/cb` 同样保留兼容。

## 常用命令一览

| 命令 / 缩写                                         | 作用                                                                                 |
| --------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `help` / `-h` `[主题]`                              | 查看帮助；支持主题 `set` / `get` / `status` / `hot` / `hide` / `aliases`             |
| `status` / `st` `[--live \| --quick]`               | 查看运行状态；`--live` 实时复核并回写缓存，`--quick` 快速读取                        |
| `verify` / `v`                                      | 等同 `status --live`                                                                 |
| `get` / `g` `<key>`                                 | 读取单个配置键                                                                       |
| `set` `<key> <value>`                               | 统一写入配置（带参数校验与副作用）                                                   |
| `toggle` / `t` `reqable\|proxypin` `0\|1`           | 切换内置证书源开关                                                                   |
| `sync_apps` / `sa`                                  | 从已安装 App 重新同步内置证书源                                                      |
| `list_custom` / `ls`                                | 列出自定义证书                                                                       |
| `list_applied_fps` / `lf`                           | 列出当前已生效的证书指纹                                                             |
| `cert_info` / `info` `<目标>`                       | 查看证书主题、颁发者、有效期与指纹                                                   |
| `install_custom` / `ic` `<b64>`                     | 导入自定义证书（供 WebUI 调用）                                                      |
| `import_app_preset` / `ip` `<预设名>`               | 导入抓包软件预设（如 `httpcanary` / `adguard` / `pcapdroid` / `httpglass` / `vnet`） |
| `remove_custom` / `rm` `<文件>`                     | 删除自定义证书                                                                       |
| `hot_mount` / `hm` `user\|sd\|all` `[路径]`         | 发起免重启临时热挂载                                                                 |
| `hot_unmount` / `hu`                                | 无痕卸载当前热挂载会话                                                               |
| `set_hide_allow` / `hide` `0\|1`                    | 开关挂载隐藏协助                                                                     |
| `hide_reregister` / `hr`                            | 立刻重登记 umount 路径（含 ksud / SuSFS / NoHello / FolkPatch）                      |
| `set_zn_hide_allow` / `zn` `0\|1`                   | 开关 Zygisk 挂载过滤                                                                 |
| `set_zn_hide_anon_exec` / `zna` `0\|1`              | 开关挂钩目标的匿名跳板 maps 隐藏                                                     |
| `set_zn_filter_mode` / `znm` `blacklist\|whitelist` | 切换 Zygisk 黑 / 白名单模式                                                          |
| `get_zn_blacklist` / `gzb`                          | 读取 Zygisk 黑名单                                                                   |
| `set_zn_blacklist` / `szb` `<b64>`                  | 写入 Zygisk 黑名单                                                                   |
| `get_zn_whitelist` / `gzn`                          | 读取 Zygisk 白名单                                                                   |
| `set_zn_whitelist` / `szn` `<b64>`                  | 写入 Zygisk 白名单                                                                   |
| `set_ui_lang` `system\|zh-CN\|en`                   | 切换界面与模块简介语言                                                               |

::: info 已停用命令
`reinject` / `sync` 已停用并固定提示需重启；永久配置修改后请重启生效，临时测试请使用 `hot_mount` / `hot_unmount`。
:::

## `cb set` 可用键

```bash
/data/adb/certbridge/cb set <key> <value>
# 查看完整列表
/data/adb/certbridge/cb help set
```

| 键                                                                                              | 取值                                  |
| ----------------------------------------------------------------------------------------------- | ------------------------------------- |
| `mount_mode`                                                                                    | `compatible` \| `magic`               |
| `experimental_14_system`                                                                        | `auto` \| `skip`                      |
| `tmpfs_style`                                                                                   | `dev` \| `mnt` \| `short` \| `legacy` |
| `quiet_prop` / `hot_allow` / `hide_allow` / `zn_hide_allow` / `zn_hide_anon_exec`               | `0` \| `1`                            |
| `zn_filter_mode`                                                                                | `blacklist` \| `whitelist`            |
| `force_bind_capture` / `late_inject` / `boot_bind_zygote` / `boot_multi_apex` / `service_probe` | `0` \| `1`                            |
| `reqable` / `proxypin`                                                                          | `0` \| `1`                            |

键义详解见 [配置项与挂载模式](/reference/config)。

## 常用示例

```bash
CB=/data/adb/certbridge/cb

$CB status --live          # 实时复核注入状态
$CB set mount_mode compatible
$CB toggle reqable 1
$CB sync_apps              # 从 App 重新同步根证书
$CB hm user                # 免重启临时挂载用户区证书
$CB hu                     # 撤销临时会话
$CB hide 1                 # 开启隐藏协助
$CB hr                     # 立刻重登记 umount 路径
```
