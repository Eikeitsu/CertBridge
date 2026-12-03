export type {
  ThemeMode,
  ThemePack,
  ResolvedTheme,
  TabName,
  BuiltinCertKind,
  MountMode,
  Experimental14System,
  TmpfsStyle,
  HotMountMode,
  TrustTone,
  FlagTone,
} from "./enums";

export type ExecResult = {
  errno: number;
  stdout: string;
  stderr: string;
};

export type ModuleStatus = {
  module_ok?: string;
  hot_supported?: string;
  disabled?: string;
  api?: string;
  release?: string;
  /** L1 大类：Magisk | KernelSU | APatch | Unknown */
  root?: string;
  /** L2 分支：official | SukiSU | BakaSU | KernelSU-Next | Kitsune | … */
  root_flavor?: string;
  active_count?: string;
  custom_count?: string;
  base_count?: string;
  store_count?: string;
  apex_ok?: string;
  pending_reboot?: string;
  inject_error?: string;
  inject_reason?: string;
  inject_message?: string;
  inject_hint?: string;
  desc_short?: string;
  desc_body?: string;
  status_cached?: string;
  status_live?: string;
  status_quick?: string;
  status_phase?: string;
  status_tag?: string;
  reqable_enabled?: string;
  reqable_active?: string;
  reqable_available?: string;
  reqable_display?: string;
  reqable_title?: string;
  proxypin_enabled?: string;
  proxypin_active?: string;
  proxypin_available?: string;
  proxypin_display?: string;
  proxypin_title?: string;
  hot_allow?: string;
  hide_supported?: string;
  hide_allow?: string;
  force_bind_capture?: string;
  late_inject?: string;
  boot_bind_zygote?: string;
  boot_multi_apex?: string;
  service_probe?: string;
  zn_hide_supported?: string;
  zn_hide_allow?: string;
  zn_filter_mode?: string;
  zn_hide_zn_module?: string;
  zn_hide_summary?: string;
  ssl_unlock_supported?: string;
  ssl_unlock_allow?: string;
  ssl_unlock_runtime?: string;
  ssl_unlock_apps_count?: string;
  ssl_unlock_lsposed?: string;
  ssl_unlock_lsposed_label?: string;
  ssl_unlock_summary?: string;
  zygisk_loader?: string;
  zygisk_loader_label?: string;
  zygisk_loader_ok?: string;
  profile_webui?: string;
  profile_hot?: string;
  profile_hide_assist?: string;
  profile_zn_hide?: string;
  profile_install_mode?: string;
  mount_mode?: string;
  experimental_14_system?: string;
  tmpfs_style?: string;
  quiet_prop?: string;
  stage_root?: string;
  hide_provider?: string;
  hide_provider_label?: string;
  hide_assistants?: string;
  hide_assistants_label?: string;
  hide_applied?: string;
  hide_susfs?: string;
  /** 内核 SuSFS 版本，如 v1.5.12 / v2.0.0；探测不到则为空 */
  hide_susfs_version?: string;
  /** 1=已加载 susfs_guard_lkm 等 LKM（看 /sys/module，不看 modules 目录） */
  hide_susfs_lkm?: string;
  hide_ksud_umount?: string;
  hide_nohello?: string;
  hide_kernel_umount_feature?: string;
  /** 1=已确认存在 KSU-Next 式 feature；0/空=不适用（SukiSU 等勿警告） */
  hide_kernel_umount_feature_known?: string;
  hide_try_umount_paths?: string;
  /** 1=完整 hide 探测尚未完成（勿把空助手当成最终结果） */
  hide_probe_pending?: string;
  hide_summary?: string;
  version?: string;
  hot_active?: string;
  hot_partial?: string;
  hot_stale?: string;
  hot_added?: string;
  hot_namespaces?: string;
  hot_failed?: string;
  hot_mode?: string;
  [key: string]: string | undefined;
};

export type CustomCertificate = {
  name: string;
  display: string;
};
