#!/system/bin/sh
# Hide assist: probes
# 挂载隐藏协助（可选组件）
# try_umount 登记与注入后回调

# conf hide_allow=1 时才真正注册 try_umount / 写状态文件
# 默认安装写入 hide_allow=0；自定义安装勾选隐藏时写入 hide_allow=1
hide_assist_enabled() {
  [ "$(read_conf hide_allow 0)" = "1" ]
}

# 仅 susfs4ksu / resusfs 等「模块」会开机读此文件重登记。
# 部分管理器 SuSFS 页读 App SharedPreferences，不读此目录；无对应模块时写了也无效。
SUSFS_TRY_UMOUNT_FILE="${SUSFS_TRY_UMOUNT_FILE:-/data/adb/susfs4ksu/try_umount.txt}"
# NoHello Mount Rule System（≥0.0.5）：按 App 排除列表 umount 时匹配这些 point
NOHELLO_DIR="${NOHELLO_DIR:-/data/adb/nohello}"
NOHELLO_UMOUNT_FILE="${NOHELLO_UMOUNT_FILE:-$NOHELLO_DIR/umount}"
NOHELLO_BEGIN_MARK="${NOHELLO_BEGIN_MARK:-# BEGIN CertBridge}"
NOHELLO_END_MARK="${NOHELLO_END_MARK:-# END CertBridge}"
# FolkPatch 挂载清理：/data/adb/ap/UmountPATH（走 apd mount-cleanup save；禁止 # 注释行）
FOLKPATCH_DIR="${FOLKPATCH_DIR:-/data/adb/ap}"
FOLKPATCH_UMOUNT_FILE="${FOLKPATCH_UMOUNT_FILE:-$FOLKPATCH_DIR/UmountPATH}"
FOLKPATCH_SERVICE_FILE="${FOLKPATCH_SERVICE_FILE:-$FOLKPATCH_DIR/umount_service}"
FOLKPATCH_MANAGED_STATE="${FOLKPATCH_MANAGED_STATE:-$STATEDIR/folkpatch-umount.list}"
HIDE_PROBE_CACHE="${HIDE_PROBE_CACHE:-$STATEDIR/hide-probe.cache}"
# 完整 hide status 快照（供 --quick 首屏，避免「无助手」假象）
HIDE_STATUS_CACHE="${HIDE_STATUS_CACHE:-$STATEDIR/hide-status.cache}"

hide_module_enabled() {
  moddir="$1"
  [ -d "$moddir" ] || return 1
  [ ! -f "$moddir/disable" ] && [ ! -f "$moddir/remove" ]
}

# 解析 ksu_susfs：ksu 工作目录 → 已启用模块 tools/bin → PATH
hide_resolve_susfs_bin() {
  if [ -n "${SUSFS_BIN:-}" ] && [ -x "$SUSFS_BIN" ]; then
    echo "$SUSFS_BIN"
    return 0
  fi
  for cand in /data/adb/ksu/bin/ksu_susfs /data/adb/ksud/bin/ksu_susfs; do
    if [ -x "$cand" ]; then
      echo "$cand"
      return 0
    fi
  done
  for cand in /data/adb/modules/*/tools/ksu_susfs /data/adb/modules/*/bin/ksu_susfs; do
    [ -x "$cand" ] || continue
    moddir=$(dirname "$(dirname "$cand")")
    hide_module_enabled "$moddir" || continue
    echo "$cand"
    return 0
  done
  cand=$(command -v ksu_susfs 2>/dev/null) || cand=
  [ -n "$cand" ] && [ -x "$cand" ] && echo "$cand" && return 0
  return 1
}

# 规范化 SuSFS 版本串：输出 vX.Y…，失败返回 1
hide_normalize_susfs_ver() {
  _raw=$(printf '%s' "$1" | tr -d '\r' | head -n1)
  _raw=$(printf '%s' "$_raw" | sed -E 's/^[[:space:]]+//;s/[[:space:]]+$//')
  [ -n "$_raw" ] || return 1
  case "$_raw" in
    *Requires*|*requires*|*'[-]'*|*'not support'*|*'unsupported'*|*Usage*|*usage:*|*unknown*|*Unknown*)
      return 1
      ;;
  esac
  # 整行即版本，或从杂音里抠 v1.5.x / 1.5.x
  if printf '%s' "$_raw" | grep -qE '^v?[0-9]+\.[0-9]+([.0-9A-Za-z_-]*)$'; then
    case "$_raw" in
      v*) echo "$_raw" ;;
      *) echo "v$_raw" ;;
    esac
    return 0
  fi
  _m=$(printf '%s' "$_raw" | grep -oE 'v?[0-9]+\.[0-9]+([.0-9A-Za-z_-]*)' | head -n1)
  [ -n "$_m" ] || return 1
  case "$_m" in
    v*) echo "$_m" ;;
    *) echo "v$_m" ;;
  esac
}

# 部分新管理器：ksud 内建 susfs（旧 ksud 无此子命令）
#   ksud susfs version | support | variant | features
# 成功时 stdout 为规范化版本（vX.Y…）
hide_ksud_susfs_version() {
  _ksud=$(hide_resolve_ksud) || return 1
  _ver=$("$_ksud" susfs version 2>&1) || _ver=
  hide_normalize_susfs_ver "$_ver"
}

# ksud 侧是否已确认有 SuSFS（可无版本号）
hide_ksud_susfs_supported() {
  if _v=$(hide_ksud_susfs_version 2>/dev/null); then
    [ -n "$_v" ] && hide_probe_cache_set susfs_version "$_v"
    return 0
  fi
  _ksud=$(hide_resolve_ksud) || return 1
  _sup=$("$_ksud" susfs support 2>&1) || _sup=
  case "$_sup" in
    *[Uu]nsupport*|*[Nn]ot\ [Ss]upport*|*'not support'*) return 1 ;;
    *[Ss]upported*|*CONFIG_KSU_SUSFS*) return 0 ;;
  esac
  return 1
}

# ksu_susfs 与内核/LKM 通信（经典路径：自早期 SusFS 起即有；LKM 与 reboot supercall 对齐）
# 成功时若能解析出版本则打印到 stdout
hide_susfs_cli_talks() {
  bin="$1"
  [ -n "$bin" ] && [ -x "$bin" ] || return 1

  ver=$("$bin" show version 2>&1) || ver=
  if _nv=$(hide_normalize_susfs_ver "$ver"); then
    echo "$_nv"
    return 0
  fi

  feats=$("$bin" show enabled_features 2>/dev/null) || feats=
  if [ -n "$feats" ] && printf '%s\n' "$feats" | grep -q 'CONFIG_KSU_SUSFS'; then
    return 0
  fi

  ver=$("$bin" version 2>&1) || ver=
  if _nv=$(hide_normalize_susfs_ver "$ver"); then
    echo "$_nv"
    return 0
  fi

  return 1
}

# 取出可展示的 SuSFS 版本：仅 CLI（不读版本文件 / config.gz）
hide_susfs_version_get() {
  cached=$(hide_probe_cache_get susfs_version 2>/dev/null) || cached=
  if [ -n "$cached" ] && [ "$cached" != "-" ]; then
    echo "$cached"
    return 0
  fi
  if [ "$cached" = "-" ]; then
    return 1
  fi

  _v=
  if _v=$(hide_ksud_susfs_version 2>/dev/null); then
    :
  elif SUSFS_BIN=$(hide_resolve_susfs_bin); then
    export SUSFS_BIN
    _v=$(hide_susfs_cli_talks "$SUSFS_BIN" 2>/dev/null) || _v=
  fi

  if [ -n "$_v" ]; then
    hide_probe_cache_set susfs_version "$_v"
    echo "$_v"
    return 0
  fi
  hide_probe_cache_set susfs_version "-"
  return 1
}

# 内核/LKM 是否具备 SuSFS：只认能与内核对话的 CLI
# 1) ksud susfs（新管理器）  2) ksu_susfs show version（经典 + LKM 同 ABI）
# 不读 susfs_version 文件（换内核后易假阳性）；不读 config.gz
hide_kernel_has_susfs() {
  if hide_ksud_susfs_supported; then
    return 0
  fi
  if SUSFS_BIN=$(hide_resolve_susfs_bin); then
    export SUSFS_BIN
    hide_susfs_cli_talks "$SUSFS_BIN" >/dev/null && return 0
  fi
  return 1
}

# 是否为已加载的 SuSFS LKM（看 ko / sysfs，不看 modules 目录是否安装）
# susfs_guard_lkm 加载后会出现 /sys/module/susfs_guard_lkm
hide_susfs_lkm_loaded() {
  [ -d /sys/module/susfs_guard_lkm ] && return 0
  # 少数构建模块名略有差异
  [ -d /sys/module/susfs4ksu_lkm ] && return 0
  return 1
}

# sidex15 susfs4ksu 是否已安装（modules 目录在即可，含 disable）
hide_susfs4ksu_module_installed() {
  [ -d /data/adb/modules/susfs4ksu ] || [ -d /data/adb/modules_update/susfs4ksu ]
}

# 其它 resusfs 类模块配置目录是否有对应模块
_hide_susfs_persist_module_ok() {
  _cfg="$1"
  case "$_cfg" in
    /data/adb/susfs4ksu) hide_susfs4ksu_module_installed ;;
    /data/adb/resusfs)
      [ -d /data/adb/modules/resusfs ] || [ -d /data/adb/modules_update/resusfs ]
      ;;
    /data/adb/ReSuFS)
      [ -d /data/adb/modules/ReSuFS ] || [ -d /data/adb/modules_update/ReSuFS ]
      ;;
    *) return 1 ;;
  esac
}

# 清理误建且无模块消费的配置目录（旧版 mkdir 遗留）
hide_cleanup_orphan_susfs_persist_dirs() {
  if [ -d /data/adb/susfs4ksu ] && ! hide_susfs4ksu_module_installed; then
    rm -rf /data/adb/susfs4ksu 2>/dev/null || true
    log_info "hide: removed orphan /data/adb/susfs4ksu (susfs4ksu module not installed)"
  fi
}

# 可选：管理器配置目录（仅用于 try_umount.txt 持久化，不作为「有无 SuSFS」判据）
hide_susfs_persist_dir_hint() {
  for d in /data/adb/susfs4ksu /data/adb/resusfs /data/adb/ReSuFS; do
    [ -d "$d" ] || continue
    _hide_susfs_persist_module_ok "$d" || continue
    return 0
  done
  for prop in /data/adb/modules/*/module.prop; do
    [ -f "$prop" ] || continue
    moddir=$(dirname "$prop")
    hide_module_enabled "$moddir" || continue
    id=$(awk -F= '$1=="id"{sub(/^[^=]*=/,""); print; exit}' "$prop" 2>/dev/null | tr -d '\r')
    name=$(awk -F= '$1=="name"{sub(/^[^=]*=/,""); print; exit}' "$prop" 2>/dev/null | tr -d '\r')
    blob=$(printf '%s %s %s' "$id" "$name" "${moddir##*/}" | tr 'A-Z' 'a-z')
    case "$blob" in
      *susfs*) return 0 ;;
    esac
  done
  return 1
}

# 解析 try_umount 持久化文件：仅当对应 susfs 模块已安装且配置目录存在才写。
hide_resolve_susfs_try_umount_file() {
  if [ -n "${SUSFS_TRY_UMOUNT_FILE_OVERRIDE:-}" ]; then
    echo "$SUSFS_TRY_UMOUNT_FILE_OVERRIDE"
    return 0
  fi
  for d in /data/adb/susfs4ksu /data/adb/resusfs /data/adb/ReSuFS; do
    [ -d "$d" ] || continue
    _hide_susfs_persist_module_ok "$d" || continue
    echo "$d/try_umount.txt"
    return 0
  done
  return 1
}
hide_probe_cache_boot_ok() {
  [ -f "$HIDE_PROBE_CACHE" ] || return 1
  cache_boot=$(awk -F= '$1 == "boot_id" { sub(/^[^=]*=/, ""); print; exit }' "$HIDE_PROBE_CACHE" 2>/dev/null | tr -d '\r')
  cache_epoch=$(awk -F= '$1 == "boot_epoch" { sub(/^[^=]*=/, ""); print; exit }' "$HIDE_PROBE_CACHE" 2>/dev/null | tr -d '\r')
  cur_boot=$(current_boot_id 2>/dev/null)
  cur_epoch=$(current_boot_epoch 2>/dev/null)
  [ -n "$cache_boot" ] && [ "$cache_boot" = "$cur_boot" ] || return 1
  [ "$cache_epoch" = "$cur_epoch" ]
}

hide_probe_cache_get() {
  key="$1"
  hide_probe_cache_boot_ok || return 1
  val=$(awk -F= -v key="$key" '$1 == key { sub(/^[^=]*=/, ""); print; exit }' "$HIDE_PROBE_CACHE" 2>/dev/null | tr -d '\r')
  [ -n "$val" ] || return 1
  echo "$val"
}

hide_probe_cache_set() {
  key="$1"
  value="$2"
  mkdir -p "$STATEDIR" 2>/dev/null || return 0
  cur_boot=$(current_boot_id 2>/dev/null)
  cur_epoch=$(current_boot_epoch 2>/dev/null)
  tmp="$HIDE_PROBE_CACHE.tmp.$$"
  if hide_probe_cache_boot_ok; then
    awk -F= -v key="$key" -v value="$value" '
      BEGIN { done=0 }
      $1 == key { print key "=" value; done=1; next }
      { print }
      END { if (!done) print key "=" value }
    ' "$HIDE_PROBE_CACHE" >"$tmp" 2>/dev/null || {
      rm -f "$tmp"
      return 0
    }
  else
    {
      echo "boot_id=$cur_boot"
      echo "boot_epoch=$cur_epoch"
      [ "$key" = "susfs_kernel" ] || echo "susfs_kernel=0"
      [ "$key" = "ksud_umount" ] || echo "ksud_umount=0"
      # 勿预置 ksud_feat=0，否则尚未探测会被当成「已关」
      [ "$key" = "nohello" ] || echo "nohello=0"
      [ "$key" = "folkpatch" ] || echo "folkpatch=0"
      echo "$key=$value"
    } >"$tmp" 2>/dev/null || {
      rm -f "$tmp"
      return 0
    }
  fi
  mv -f "$tmp" "$HIDE_PROBE_CACHE" 2>/dev/null || rm -f "$tmp"
}

hide_probe_cache_clear() {
  rm -f "$HIDE_PROBE_CACHE" 2>/dev/null
}

# 删除单个键（刷新时重探 feature，避免误缓存卡住）
hide_probe_cache_unset() {
  key="$1"
  [ -n "$key" ] || return 0
  hide_probe_cache_boot_ok || return 0
  tmp="$HIDE_PROBE_CACHE.tmp.$$"
  awk -F= -v key="$key" '$1 != key { print }' "$HIDE_PROBE_CACHE" >"$tmp" 2>/dev/null || {
    rm -f "$tmp"
    return 0
  }
  mv -f "$tmp" "$HIDE_PROBE_CACHE" 2>/dev/null || rm -f "$tmp"
}

# SuSFS 可用 = 内核具备 SuSFS（不是「装了某个管理器模块」）。
# 缓存键 susfs_kernel；仅缓存阳性。阴性不缓存，避免首次探测失败/无 zcat 后整次开机卡死。
hide_susfs_available() {
  cached=$(hide_probe_cache_get susfs_kernel 2>/dev/null) || cached=
  if [ "$cached" = "1" ]; then
    return 0
  fi
  if hide_kernel_has_susfs; then
    hide_probe_cache_set susfs_kernel 1
    return 0
  fi
  return 1
}

# ksu_susfs 二进制是否存在（登记时可选通道；无则走 ksud）
hide_susfs_bin_present() {
  if SUSFS_BIN=$(hide_resolve_susfs_bin); then
    export SUSFS_BIN
    return 0
  fi
  return 1
}

# 该 ksu_susfs 是否仍提供 add_try_umount（新构建多已迁到 ksud，无则返回失败）
hide_susfs_supports_try_umount() {
  cached=$(hide_probe_cache_get susfs_try_umount_cmd 2>/dev/null) || cached=
  case "$cached" in
    1) return 0 ;;
    0) return 1 ;;
  esac
  hide_susfs_bin_present || {
    hide_probe_cache_set susfs_try_umount_cmd 0
    return 1
  }
  _help=$("$SUSFS_BIN" --help 2>&1) || _help=
  [ -n "$_help" ] || _help=$("$SUSFS_BIN" 2>&1) || _help=
  if printf '%s' "$_help" | grep -qiE 'add_try_umount'; then
    hide_probe_cache_set susfs_try_umount_cmd 1
    return 0
  fi
  hide_probe_cache_set susfs_try_umount_cmd 0
  return 1
}

# 解析 ksud 二进制（各 KernelSU 系管理器通常落在 ksu 工作目录）
hide_resolve_ksud() {
  if [ -n "${KSUD_BIN:-}" ] && [ -x "$KSUD_BIN" ]; then
    echo "$KSUD_BIN"
    return 0
  fi
  for cand in \
    /data/adb/ksu/bin/ksud \
    /data/adb/ksud/bin/ksud \
    /data/adb/ksu/ksud; do
    if [ -x "$cand" ]; then
      echo "$cand"
      return 0
    fi
  done
  cand=$(command -v ksud 2>/dev/null) || cand=
  [ -n "$cand" ] && [ -x "$cand" ] && echo "$cand" && return 0
  return 1
}

# feature check 首行：supported|unsupported|managed（有子系统即通道存在）
hide_ksud_feature_check_ku() {
  _ksud=$(hide_resolve_ksud) || return 1
  _chk=$("$_ksud" feature check kernel_umount 2>&1) || true
  _chk=$(printf '%s' "$_chk" | tr -d '\r' | head -n 1 | tr 'A-Z' 'a-z')
  case "$_chk" in
    supported|unsupported|managed) echo "$_chk"; return 0 ;;
  esac
  return 1
}

# 本 boot 缓存 CLI 风格：kernel（上游 kernel umount）| top（顶层 umount）| none
# 登记/清除/列表只走这一条，避免每次 help grep + 双路径试探
# 阳性才缓存；none 不缓存（早期探测失败后本 boot 仍可再探）
hide_ksud_umount_style() {
  cached=$(hide_probe_cache_get ksud_umount_style 2>/dev/null) || cached=
  case "$cached" in
    kernel|top)
      echo "$cached"
      return 0
      ;;
  esac

  _ksud=$(hide_resolve_ksud) || _ksud=
  _style=none
  if [ -n "$_ksud" ]; then
    # 上游主路径：kernel umount（不要求 SuSFS）
    if "$_ksud" kernel umount 2>&1 | grep -qiE \
        '(^|[[:space:]])(add|delete|remove|list|del)([[:space:]/]|$)'; then
      _style=kernel
    elif "$_ksud" kernel 2>&1 | grep -qiE '(^|[[:space:]])umount([[:space:]/]|$)'; then
      _style=kernel
    elif hide_ksud_feature_check_ku >/dev/null 2>&1; then
      _style=kernel
    else
      _st=$(hide_ksud_umount_feature_probe 2>/dev/null) || _st=n
      case "$_st" in
        1|0) _style=kernel ;;
      esac
    fi
    # 部分管理器只有顶层 umount
    if [ "$_style" = "none" ] && \
        "$_ksud" umount 2>&1 | grep -qiE \
          '(^|[[:space:]])(add|list|remove|del|save|apply)([[:space:]/]|$)'; then
      _style=top
    fi
  fi

  if [ "$_style" != "none" ]; then
    hide_probe_cache_set ksud_umount_style "$_style"
    hide_probe_cache_set ksud_umount 1
  fi
  echo "$_style"
}

# 结果按 boot 缓存「通道可用」；开关状态不在此缓存（见 feature_probe）
hide_ksud_kernel_umount_available() {
  cached=$(hide_probe_cache_get ksud_umount 2>/dev/null) || cached=
  if [ "$cached" = "1" ]; then
    return 0
  fi
  case "$(hide_ksud_umount_style 2>/dev/null)" in
    kernel|top) return 0 ;;
  esac
  return 1
}

# 解析 feature get / list 输出 → on|off|na
# feature get 典型输出：
#   Feature: kernel_umount (1)
#   Value: 1
#   Status: enabled
hide_ksud_parse_feature_state() {
  _raw=$(printf '%s' "$1" | tr -d '\r')
  [ -n "$_raw" ] || {
    echo na
    return 0
  }
  if printf '%s' "$_raw" | grep -qiE \
      'not supported by kernel|unknown feature|usage:'; then
    echo na
    return 0
  fi

  # 优先显式 Value: 行（非 0 即开）；Android awk 多无 IGNORECASE
  _val=$(printf '%s\n' "$_raw" | awk -F': *' '
    tolower($1) == "value" {
      gsub(/[[:space:]]/, "", $2)
      print $2
      exit
    }
  ')
  if [ -n "$_val" ]; then
    case "$_val" in
      0|0.*) echo off ;;
      *) echo on ;;
    esac
    return 0
  fi

  # Status: enabled / disabled
  if printf '%s\n' "$_raw" | grep -qiE '^[[:space:]]*Status:[[:space:]]*enabled\b'; then
    echo on
    return 0
  fi
  if printf '%s\n' "$_raw" | grep -qiE '^[[:space:]]*Status:[[:space:]]*disabled\b'; then
    echo off
    return 0
  fi

  # list 行：[ENABLED (1)] kernel_umount (ID=1) / [DISABLED] ...
  if printf '%s\n' "$_raw" | grep -qiE '\[ENABLED'; then
    echo on
    return 0
  fi
  if printf '%s\n' "$_raw" | grep -qiE '\[DISABLED\]'; then
    echo off
    return 0
  fi
  if printf '%s\n' "$_raw" | grep -qiE '\[NOT_SUPPORTED\]'; then
    echo na
    return 0
  fi

  # 兜底：整段里找 value=1 / enabled（避免误伤 Description 里的 not）
  if printf '%s' "$_raw" | grep -qiE 'value[=:][[:space:]]*[1-9]|Status:[[:space:]]*enabled'; then
    echo on
    return 0
  fi
  if printf '%s' "$_raw" | grep -qiE 'value[=:][[:space:]]*0|Status:[[:space:]]*disabled'; then
    echo off
    return 0
  fi
  echo na
}

# 单次 feature get（合并 stderr；勿因非 0 退出码丢掉 stdout）
hide_ksud_feature_get_raw() {
  _name="$1"
  _ksud=$(hide_resolve_ksud) || return 1
  _out=$("$_ksud" feature get "$_name" 2>&1) || true
  [ -n "$_out" ] || return 1
  if printf '%s' "$_out" | grep -qiE '^usage:|unknown feature:'; then
    return 1
  fi
  printf '%s' "$_out"
}

# 从 feature list 抽 kernel_umount 行
hide_ksud_feature_list_ku_line() {
  _ksud=$(hide_resolve_ksud) || return 1
  _list=$("$_ksud" feature list 2>&1) || true
  [ -n "$_list" ] || return 1
  printf '%s\n' "$_list" | grep -i 'kernel_umount' | head -n 1
}

# 探测「内核级卸载 / Kernel umount」全局开关
# 有 feature 子系统的构建：
#   名 kernel_umount，id=1；get 输出 Value:/Status: 或 list 行 [ENABLED]/DISABLED]
# 无 feature 的老官方 KernelSU：返回 na（不展示此项；应用级「卸载模块」见助手 ksu_umount）
# 开关可随时改：不缓存 on/off
hide_ksud_umount_feature_probe() {
  hide_resolve_ksud >/dev/null 2>&1 || {
    echo n
    return 0
  }

  _feat=
  for _try_name in kernel_umount 1; do
    _feat=$(hide_ksud_feature_get_raw "$_try_name") || _feat=
    [ -n "$_feat" ] && break
  done

  # get 失败时用 list 行兜底
  if [ -z "$_feat" ]; then
    _feat=$(hide_ksud_feature_list_ku_line) || _feat=
  fi

  if [ -z "$_feat" ]; then
    echo n
    return 0
  fi

  case "$(hide_ksud_parse_feature_state "$_feat")" in
    on) echo 1 ;;
    off) echo 0 ;;
    *) echo n ;;
  esac
}

hide_ksud_umount_feature_on() {
  [ "$(hide_ksud_umount_feature_probe)" = "1" ]
}

# 登记前尽量打开「内核级卸载」（与管理器同开关）
hide_ensure_ksud_umount_feature() {
  _ksud=$(hide_resolve_ksud) || return 1
  _st=$(hide_ksud_umount_feature_probe)
  [ "$_st" = "1" ] && return 0
  [ "$_st" = "n" ] && return 0
  "$_ksud" feature set kernel_umount 1 >/dev/null 2>&1 && {
    log_info "hide: enabled feature kernel_umount"
    return 0
  }
  "$_ksud" feature set 1 1 >/dev/null 2>&1 && {
    log_info "hide: enabled feature id=1 (kernel_umount)"
    return 0
  }
  return 1
}

# 从 mountinfo 收集 cacerts 上实际存在的挂载点（比 list_target_stores 更贴近内核所见）
hide_collect_live_cacert_mounts() {
  mi="${1:-/proc/1/mountinfo}"
  [ -f "$mi" ] || return 0
  awk '
    $5 ~ /\/cacerts$/ {
      print $5
    }
  ' "$mi" 2>/dev/null | sort -u
}

# NoHello 已安装且启用（Magisk / APatch：登记 point 规则，由排除列表触发 umount）

# NoHello 已安装且启用（Magisk / APatch：登记 point 规则，由排除列表触发 umount）
hide_nohello_available() {
  cached=$(hide_probe_cache_get nohello 2>/dev/null) || cached=
  if [ "$cached" = "1" ]; then
    return 0
  fi
  ok=0
  if hide_module_enabled /data/adb/modules/zygisk_nohello || \
      hide_module_enabled /data/adb/modules/NoHello || \
      hide_module_enabled /data/adb/modules/zygisk-nohello; then
    ok=1
  fi
  [ "$ok" = "1" ] && hide_probe_cache_set nohello 1
  [ "$ok" = "1" ]
}

# 解析 FolkPatch apd 可执行文件
hide_resolve_folkpatch_apd() {
  for _apd in /data/adb/apd /data/adb/ap/bin/apd; do
    if [ -x "$_apd" ]; then
      echo "$_apd"
      return 0
    fi
  done
  return 1
}

# FolkPatch：管理器或 apd / UmountPATH 存在时，可用 apd mount-cleanup 或写 UmountPATH
hide_folkpatch_available() {
  cached=$(hide_probe_cache_get folkpatch 2>/dev/null) || cached=
  if [ "$cached" = "1" ]; then
    return 0
  fi
  ok=0
  if [ -f "$FOLKPATCH_UMOUNT_FILE" ] || [ -f "$FOLKPATCH_SERVICE_FILE" ]; then
    ok=1
  elif type _root_mgr_pkg_installed >/dev/null 2>&1 && \
      _root_mgr_pkg_installed me.yuki.folk; then
    ok=1
  else
    for _apd in /data/adb/apd /data/adb/ap/bin/apd; do
      if [ -f "$_apd" ] && type _root_blob_has >/dev/null 2>&1 && \
          { _root_blob_has "$_apd" 'folkpatch' || _root_blob_has "$_apd" 'me.yuki.folk'; }; then
        ok=1
        break
      fi
    done
  fi
  [ "$ok" = "1" ] && hide_probe_cache_set folkpatch 1
  [ "$ok" = "1" ]
}

# 生成 NoHello 单条 point 规则（整行精确匹配，便于增删）
