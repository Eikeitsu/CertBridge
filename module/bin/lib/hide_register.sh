#!/system/bin/sh
# Hide assist: register / assist
# 挂载隐藏协助（可选组件）
# try_umount 登记与注入后回调

# 退出码：0=新登记成功；2=已存在（视为成功）；1=失败（原因在 HIDE_UMOUNT_ERR）
HIDE_UMOUNT_ERR=

_hide_umount_err_is_exists() {
  printf '%s' "$1" | grep -qiE \
    'already|exist|exists|duplicate|duplicated|has been added|in (the )?list|registered'
}

# list 行是否含目标路径（可能为「path」或「path flags」等多列）
_hide_umount_list_line_has() {
  _needle="$1"
  _text="$2"
  [ -n "$_needle" ] && [ -n "$_text" ] || return 1
  printf '%s\n' "$_text" | awk -v t="$_needle" '
    {
      gsub(/\r/, "")
      if ($0 == t || $1 == t) { found=1; exit }
      q = "\"" t "\""
      if (index($0, q) > 0) { found=1; exit }
    }
    END { exit found ? 0 : 1 }
  ' && return 0
  printf '%s\n' "$_text" | grep -F "$_needle" >/dev/null 2>&1 || return 1
  printf '%s\n' "$_text" | awk -v t="$_needle" '
    index($0, t) == 0 { next }
    {
      gsub(/\r/, "")
      n = split($0, a, /[[:space:]",={}]+/)
      for (i = 1; i <= n; i++) if (a[i] == t) { found=1; exit }
    }
    END { exit found ? 0 : 1 }
  '
}

# 是否已在 umount 列表（只查本 boot 探测到的 CLI 风格）
hide_ksud_umount_list_has() {
  target="$1"
  _ksud="$2"
  _style="${3:-}"
  [ -n "$target" ] && [ -n "$_ksud" ] || return 1
  [ -n "$_style" ] || _style=$(hide_ksud_umount_style 2>/dev/null) || _style=none
  case "$_style" in
    kernel)
      _list=$("$_ksud" kernel umount list 2>/dev/null) || _list=
      _hide_umount_list_line_has "$target" "$_list"
      ;;
    top)
      _list=$("$_ksud" umount list 2>/dev/null) || _list=
      _hide_umount_list_line_has "$target" "$_list"
      ;;
    *) return 1 ;;
  esac
}

# 单次 add。退出码：0=已写入；2=路径已在名单（flags 未改）；1=失败
# flags：0=普通；2=MNT_DETACH。
# 传播中的 apex 用 2 会 -39，须 isolate 成 private 后再登记 2（见 hide_reregister_apex_umount）。
# 非 apex（如 /system/etc/security/cacerts）可直接用 2。
_hide_ksud_umount_add_once() {
  _ksud="$1"
  _mode="$2"
  _path="$3"
  _flags="${4:-0}"
  case "$_flags" in
    ''|*[!0-9]*) _flags=0 ;;
  esac
  _out=
  _rc=1
  case "$_mode" in
    kernel)
      _out=$("$_ksud" kernel umount add "$_path" --flags "$_flags" 2>&1)
      _rc=$?
      if [ "$_rc" != "0" ] && ! _hide_umount_err_is_exists "$_out"; then
        _out2=$("$_ksud" kernel umount add "$_path" -f "$_flags" 2>&1)
        _rc2=$?
        if [ "$_rc2" = "0" ] || _hide_umount_err_is_exists "$_out2"; then
          _out=$_out2
          _rc=$_rc2
        fi
      fi
      ;;
    top)
      _out=$("$_ksud" umount add "$_path" --flags "$_flags" 2>&1)
      _rc=$?
      if [ "$_rc" != "0" ] && ! _hide_umount_err_is_exists "$_out"; then
        _out2=$("$_ksud" umount add "$_path" -f "$_flags" 2>&1)
        _rc2=$?
        if [ "$_rc2" = "0" ] || _hide_umount_err_is_exists "$_out2"; then
          _out=$_out2
          _rc=$_rc2
        fi
      fi
      ;;
    *) return 1 ;;
  esac
  # 仅显式 flags 0 失败时再试无 flags；flags 2 失败不退回，避免留下拆不掉的登记
  if [ "$_flags" = "0" ] && [ "$_rc" != "0" ] && ! _hide_umount_err_is_exists "$_out"; then
    case "$_mode" in
      kernel) _out2=$("$_ksud" kernel umount add "$_path" 2>&1) ;;
      top) _out2=$("$_ksud" umount add "$_path" 2>&1) ;;
    esac
    _rc2=$?
    if [ "$_rc2" = "0" ] || _hide_umount_err_is_exists "$_out2"; then
      _out=$_out2
      _rc=$_rc2
    fi
  fi
  HIDE_UMOUNT_ERR=$(printf '%s' "$_out" | tr '\n' ' ' | sed 's/[[:space:]]*$//')
  if [ "$_rc" = "0" ]; then
    return 0
  fi
  if _hide_umount_err_is_exists "$_out"; then
    return 2
  fi
  return 1
}

# 上游：先 notify-module-mounted，再 umount add（无子命令则忽略）
hide_ksud_notify_module_mounted() {
  _ksud=$(hide_resolve_ksud) || return 1
  "$_ksud" kernel notify-module-mounted >/dev/null 2>&1
}

# 若管理器提供 umount apply：把已落盘列表灌回内核（无则忽略）
hide_ksud_umount_apply_saved() {
  _ksud=$(hide_resolve_ksud) || return 1
  if "$_ksud" umount apply >/dev/null 2>&1; then
    log_info "hide: ksud umount apply"
    return 0
  fi
  return 1
}

# 若管理器提供落盘 CLI：umount save / feature save（无则忽略）
hide_ksud_umount_persist() {
  _ksud=$(hide_resolve_ksud) || return 1
  _did=0
  if "$_ksud" umount save >/dev/null 2>&1; then
    log_info "hide: ksud umount save"
    _did=1
  fi
  "$_ksud" feature save >/dev/null 2>&1 && _did=1
  [ "$_did" = "1" ] && return 0
  return 1
}

# 规范化挂载点路径：去尾斜杠（上游要求绝对路径且不以 / 结尾）
_hide_normalize_umount_path() {
  _p="$1"
  [ -n "$_p" ] || {
    echo ""
    return 1
  }
  while [ "$_p" != "/" ] && [ "${_p%/}" != "$_p" ]; do
    _p=${_p%/}
  done
  echo "$_p"
}

# 登记 umount 路径：只走本 boot 缓存的 CLI 风格（kernel|top）。
# 第二参数为 flags（默认 0）。apex 未 isolate 前用 0；isolate 后由 hide_reregister_apex_umount 升为 2。
# 非 apex 可传 2。只写内核表。
# 第三参数 force=1：已存在时先 del 再按本次 flags 写入（仅 isolate 后升级 DETACH 时用）。
hide_try_ksud_umount_add() {
  target=$(_hide_normalize_umount_path "$1")
  _flags="${2:-0}"
  _force="${3:-0}"
  HIDE_UMOUNT_ERR=
  [ -n "$target" ] || return 1
  case "$_flags" in
    ''|*[!0-9]*) _flags=0 ;;
  esac
  _ksud=$(hide_resolve_ksud) || return 1
  hide_ensure_ksud_umount_feature 2>/dev/null || true
  _style=$(hide_ksud_umount_style 2>/dev/null) || _style=none
  [ "$_style" = "none" ] && {
    HIDE_UMOUNT_ERR="ksud umount unavailable"
    return 1
  }

  _hide_ksud_umount_add_once "$_ksud" "$_style" "$target" "$_flags"
  _add_rc=$?
  # 仅 force 升级 flags 时才 del+add；日常登记已存在则保留，避免新 flags 失败把旧条目弄丢
  if [ "$_add_rc" = "2" ] && [ "$_force" = "1" ]; then
    if type hide_try_ksud_umount_del >/dev/null 2>&1; then
      hide_try_ksud_umount_del "$target" >/dev/null 2>&1 || true
    else
      case "$_style" in
        kernel) "$_ksud" kernel umount del "$target" >/dev/null 2>&1 || true ;;
        top) "$_ksud" umount del "$target" >/dev/null 2>&1 || true ;;
      esac
    fi
    _hide_ksud_umount_add_once "$_ksud" "$_style" "$target" "$_flags"
    _add_rc=$?
  fi
  if [ "$_add_rc" = "0" ]; then
    return 0
  fi
  if [ "$_add_rc" = "2" ]; then
    return 2
  fi
  return 1
}

# apex 挂载已改为 zygote 内 private、并从 init 卸掉之后：用 MNT_DETACH 重登记。
# 传播挂载上的 flags 2 会 -39；这份调用只给 isolate 成功的路径。
# force=1：若早先以 flags 0 占位，删后改记 2。
hide_reregister_apex_umount() {
  target="$1"
  [ -n "$target" ] || return 0
  hide_assist_enabled || return 0
  hide_try_ksud_umount_add "$target" 2 1
  _rc=$?
  if [ "$_rc" = "0" ] || [ "$_rc" = "2" ]; then
    log_info "hide: apex umount registered MNT_DETACH ($target)"
    hide_record_applied "$target" 2>/dev/null || true
    return 0
  fi
  log_warn "hide: apex MNT_DETACH register failed ($target)${HIDE_UMOUNT_ERR:+: $HIDE_UMOUNT_ERR}"
  return 1
}

# 退出码：0=成功；2=已存在；3=本机构建无 add_try_umount（改走 ksud）；1=失败
hide_try_susfs_umount_add() {
  target="$1"
  HIDE_UMOUNT_ERR=
  hide_susfs_bin_present || return 1
  if ! hide_susfs_supports_try_umount; then
    HIDE_UMOUNT_ERR="add_try_umount not in this ksu_susfs (use ksud)"
    return 3
  fi
  _out=$("$SUSFS_BIN" add_try_umount "$target" 1 2>&1)
  _rc=$?
  if [ "$_rc" != "0" ]; then
    _out2=$("$SUSFS_BIN" add_try_umount "$target" 2>&1)
    _rc2=$?
    if [ "$_rc2" = "0" ]; then
      HIDE_UMOUNT_ERR=
      return 0
    fi
    [ -n "$_out2" ] && _out="$_out2"
    _rc=$_rc2
  fi
  HIDE_UMOUNT_ERR=$(printf '%s' "$_out" | tr '\n' ' ' | sed 's/[[:space:]]*$//')
  [ "$_rc" = "0" ] && return 0
  if _hide_umount_err_is_exists "$HIDE_UMOUNT_ERR"; then
    return 2
  fi
  # 运行时才发现无子命令（help 探测漏了）
  if printf '%s' "$HIDE_UMOUNT_ERR" | grep -qiE 'unrecognized subcommand|unknown command|invalid command'; then
    hide_probe_cache_set susfs_try_umount_cmd 0
    return 3
  fi
  return 1
}

# 生成 NoHello 单条 point 规则（整行精确匹配，便于增删）
hide_nohello_rule_line() {
  target="$1"
  [ -n "$target" ] || return 1
  case "$target" in
    */) target=${target%/} ;;
  esac
  printf 'point { "%s" }\n' "$target"
}

# 从 umount 文件去掉本模块托管块，保留用户其它规则

# 读取托管块内已有 point 路径
hide_nohello_managed_paths() {
  [ -f "$NOHELLO_UMOUNT_FILE" ] || return 0
  awk -v begin="$NOHELLO_BEGIN_MARK" -v end="$NOHELLO_END_MARK" '
    $0 == begin { inblock=1; next }
    $0 == end { inblock=0; next }
    inblock {
      if ($0 ~ /^[[:space:]]*point[[:space:]]*\{[[:space:]]*"/) {
        line=$0
        sub(/^[[:space:]]*point[[:space:]]*\{[[:space:]]*"/, "", line)
        sub(/".*/, "", line)
        if (length(line) > 0) print line
      }
    }
  ' "$NOHELLO_UMOUNT_FILE" 2>/dev/null
}

# 重写托管块：paths 为换行分隔的目标路径列表

# 重写托管块：paths 为换行分隔的目标路径列表
hide_nohello_rewrite_managed() {
  paths="$1"
  mkdir -p "$NOHELLO_DIR" 2>/dev/null || return 1
  tmp_all="$NOHELLO_UMOUNT_FILE.tmp.$$"
  tmp_rest="$NOHELLO_UMOUNT_FILE.rest.$$"
  hide_nohello_strip_managed "$NOHELLO_UMOUNT_FILE" "$tmp_rest"
  {
    if [ -s "$tmp_rest" ]; then
      awk 'NF{p=1} p{print}' "$tmp_rest" | awk '
        { lines[NR]=$0 }
        END {
          end=NR
          while (end>0 && lines[end] ~ /^[[:space:]]*$/) end--
          for (i=1;i<=end;i++) print lines[i]
          if (end>0) print ""
        }
      '
    fi
    if [ -n "$paths" ]; then
      echo "$NOHELLO_BEGIN_MARK"
      printf '%s\n' "$paths" | while IFS= read -r p; do
        [ -n "$p" ] || continue
        hide_nohello_rule_line "$p"
      done
      echo "$NOHELLO_END_MARK"
    fi
  } >"$tmp_all" 2>/dev/null || {
    rm -f "$tmp_all" "$tmp_rest"
    return 1
  }
  mv -f "$tmp_all" "$NOHELLO_UMOUNT_FILE" 2>/dev/null || {
    rm -f "$tmp_all" "$tmp_rest"
    return 1
  }
  rm -f "$tmp_rest" 2>/dev/null
  return 0
}

hide_nohello_persist() {
  target="$1"
  [ -n "$target" ] || return 0
  hide_nohello_available || return 0
  case "$target" in
    */) target=${target%/} ;;
  esac
  paths=
  seen=0
  while IFS= read -r p; do
    [ -n "$p" ] || continue
    if [ -z "$paths" ]; then
      paths="$p"
    else
      paths="$paths
$p"
    fi
    [ "$p" = "$target" ] && seen=1
  done <<EOF
$(hide_nohello_managed_paths)
EOF
  if [ "$seen" != "1" ]; then
    if [ -z "$paths" ]; then
      paths="$target"
    else
      paths="$paths
$target"
    fi
  fi
  hide_nohello_rewrite_managed "$paths" || {
    log_warn "hide: NoHello umount rule write failed ($target)"
    return 1
  }
  # Magisk/APatch：标记按 companion 评估 MRS，避免 whitelist+规则时每进程重算
  touch "$NOHELLO_DIR/umount_persist" 2>/dev/null || \
    touch "$NOHELLO_DIR/umount_persists" 2>/dev/null || true
  log_debug "hide: NoHello umount rule registered ($target)"
  return 0
}

# FolkPatch UmountPATH：托管块内每行一条绝对路径
hide_folkpatch_managed_paths() {
  [ -f "$FOLKPATCH_UMOUNT_FILE" ] || return 0
  awk -v begin="$FOLKPATCH_BEGIN_MARK" -v end="$FOLKPATCH_END_MARK" '
    $0 == begin { inblock=1; next }
    $0 == end { inblock=0; next }
    inblock {
      line=$0
      gsub(/\r/, "", line)
      if (line ~ /^[ \t]*$/ || line ~ /^#/) next
      if (line ~ /^\//) print line
    }
  ' "$FOLKPATCH_UMOUNT_FILE" 2>/dev/null
}

hide_folkpatch_rewrite_managed() {
  paths="$1"
  mkdir -p "$FOLKPATCH_DIR" 2>/dev/null || return 1
  tmp_all="$FOLKPATCH_UMOUNT_FILE.tmp.$$"
  tmp_rest="$FOLKPATCH_UMOUNT_FILE.rest.$$"
  hide_folkpatch_strip_managed "$FOLKPATCH_UMOUNT_FILE" "$tmp_rest"
  {
    if [ -s "$tmp_rest" ]; then
      awk 'NF{p=1} p{print}' "$tmp_rest" | awk '
        { lines[NR]=$0 }
        END {
          end=NR
          while (end>0 && lines[end] ~ /^[[:space:]]*$/) end--
          for (i=1;i<=end;i++) print lines[i]
          if (end>0) print ""
        }
      '
    fi
    if [ -n "$paths" ]; then
      echo "$FOLKPATCH_BEGIN_MARK"
      printf '%s\n' "$paths" | while IFS= read -r p; do
        [ -n "$p" ] || continue
        case "$p" in
          */) p=${p%/} ;;
        esac
        printf '%s\n' "$p"
      done
      echo "$FOLKPATCH_END_MARK"
    fi
  } >"$tmp_all" 2>/dev/null || {
    rm -f "$tmp_all" "$tmp_rest"
    return 1
  }
  mv -f "$tmp_all" "$FOLKPATCH_UMOUNT_FILE" 2>/dev/null || {
    rm -f "$tmp_all" "$tmp_rest"
    return 1
  }
  rm -f "$tmp_rest" 2>/dev/null
  return 0
}

hide_folkpatch_persist() {
  target="$1"
  [ -n "$target" ] || return 0
  hide_folkpatch_available || return 0
  case "$target" in
    */) target=${target%/} ;;
  esac
  paths=
  seen=0
  while IFS= read -r p; do
    [ -n "$p" ] || continue
    if [ -z "$paths" ]; then
      paths="$p"
    else
      paths="$paths
$p"
    fi
    [ "$p" = "$target" ] && seen=1
  done <<EOF
$(hide_folkpatch_managed_paths)
EOF
  if [ "$seen" != "1" ]; then
    if [ -z "$paths" ]; then
      paths="$target"
    else
      paths="$paths
$target"
    fi
  fi
  hide_folkpatch_rewrite_managed "$paths" || {
    log_warn "hide: FolkPatch UmountPATH write failed ($target)"
    return 1
  }
  log_info "hide: FolkPatch UmountPATH registered ($target)"
  return 0
}

hide_record_applied() {
  _add_path="${1:-}"
  case "$_add_path" in
    */) _add_path=${_add_path%/} ;;
  esac
  mkdir -p "$STATEDIR" 2>/dev/null
  _paths=
  if [ -f "$HIDE_STATE_FILE" ]; then
    _paths=$(awk -F= '$1 == "hide_paths" { sub(/^[^=]*=/, ""); print; exit }' "$HIDE_STATE_FILE" 2>/dev/null | tr -d '\r')
  fi
  if [ -n "$_add_path" ]; then
    case ",${_paths}," in
      *",${_add_path},"*) ;;
      *)
        if [ -n "$_paths" ]; then
          _paths="${_paths},${_add_path}"
        else
          _paths="$_add_path"
        fi
        ;;
    esac
  fi
  {
    echo "hide_applied=1"
    [ -n "$_paths" ] && echo "hide_paths=$_paths"
  } >"$HIDE_STATE_FILE.tmp.$$" 2>/dev/null && \
    mv -f "$HIDE_STATE_FILE.tmp.$$" "$HIDE_STATE_FILE" 2>/dev/null
}

hide_read_applied() {
  [ -f "$HIDE_STATE_FILE" ] && grep -q '^hide_applied=1' "$HIDE_STATE_FILE" 2>/dev/null
}

hide_read_recorded_paths() {
  [ -f "$HIDE_STATE_FILE" ] || return 0
  awk -F= '$1 == "hide_paths" { sub(/^[^=]*=/, ""); gsub(/,/, "\n"); print; exit }' \
    "$HIDE_STATE_FILE" 2>/dev/null | tr -d '\r'
}

# 写入 SuSFS 管理器持久列表（susfs4ksu / resusfs 等已有目录时），供其开机重登记
hide_persist_try_umount() {
  target="$1"
  [ -n "$target" ] || return 1
  persist=$(hide_resolve_susfs_try_umount_file 2>/dev/null) || persist=
  [ -n "$persist" ] || return 1
  # 目录须已由 susfs4ksu 等模块创建；不主动 mkdir 以免留下无人消费的空配置
  pdir=$(dirname "$persist")
  [ -d "$pdir" ] || return 1
  if [ ! -f "$persist" ]; then
    printf '%s\n' "# CertBridge cacerts try_umount paths" >"$persist" 2>/dev/null || return 1
  fi
  case "$target" in
    */) target=${target%/} ;;
  esac
  grep -qxF "$target" "$persist" 2>/dev/null && return 0
  printf '%s\n' "$target" >>"$persist" 2>/dev/null || return 1
  SUSFS_TRY_UMOUNT_FILE="$persist"
  export SUSFS_TRY_UMOUNT_FILE
  log_info "hide: persisted try_umount ($target → $persist)"
  return 0
}

# 对单个 cacerts 目标注册 try_umount（bind 成功后调用；需开启 hide_allow）
# 无 SuSFS 也可登记：优先 ksud；SuSFS 仅为可选通道。
hide_assist_for_target() {
  target="$1"
  [ -n "$target" ] || return 0
  hide_assist_enabled || return 0
  case "$target" in
    */) target=${target%/} ;;
  esac
  live=0
  file_ok=0

  # 1) ksud umount（不要求 SuSFS）
  # apex：isolate 前用 0（传播挂载上 DETACH=-39）；isolate 后由 hide_reregister_apex_umount 升 2
  # 非 apex：直接 2（可安全 DETACH）
  if hide_resolve_ksud >/dev/null 2>&1; then
    case "$target" in
      /apex/*) _assist_flags=0 ;;
      *) _assist_flags=2 ;;
    esac
    hide_try_ksud_umount_add "$target" "$_assist_flags"
    _k_rc=$?
    if [ "$_k_rc" = "0" ]; then
      log_info "hide: ksud umount registered ($target)"
      hide_probe_cache_set ksud_umount 1
      live=1
    elif [ "$_k_rc" = "2" ]; then
      log_debug "hide: ksud umount already present ($target)"
      hide_probe_cache_set ksud_umount 1
      live=1
    else
      log_warn "hide: ksud umount add failed ($target)${HIDE_UMOUNT_ERR:+: $HIDE_UMOUNT_ERR}"
    fi
  fi

  # 2) 经典 ksu_susfs add_try_umount（有则用；多数新构建已迁到 ksud）
  if hide_susfs_bin_present; then
    hide_try_susfs_umount_add "$target"
    _s_rc=$?
    if [ "$_s_rc" = "0" ]; then
      log_info "hide: susfs try_umount registered ($target)"
      hide_probe_cache_set susfs_kernel 1
      live=1
    elif [ "$_s_rc" = "2" ]; then
      log_debug "hide: susfs try_umount already present ($target)"
      hide_probe_cache_set susfs_kernel 1
      live=1
    elif [ "$_s_rc" = "3" ]; then
      log_debug "hide: skip susfs add_try_umount (unsupported; use ksud)"
    else
      log_warn "hide: susfs add_try_umount failed ($target)${HIDE_UMOUNT_ERR:+: $HIDE_UMOUNT_ERR}"
    fi
  fi

  # 3) 可选：susfs4ksu post-mount / boot-completed 读 try_umount.txt
  if hide_persist_try_umount "$target"; then
    file_ok=1
  fi

  # 4) NoHello point 规则（无 ksud 路径 API 时的 Magisk / APatch 通道）
  if hide_nohello_available; then
    if hide_nohello_persist "$target"; then
      live=1
    fi
  fi

  # 5) FolkPatch Umount 服务（/data/adb/fp/UmountPATH，开机清理）
  if hide_folkpatch_available; then
    if hide_folkpatch_persist "$target"; then
      live=1
    fi
  fi

  # 仅当场登记成功才标 hide_applied；只写文件不够；路径写入状态供 WebUI 展示
  if [ "$live" = "1" ]; then
    hide_record_applied "$target"
  elif [ "$file_ok" = "1" ]; then
    log_info "hide: path only in try_umount.txt ($target); need susfs4ksu module to re-apply at boot"
  elif ! hide_susfs_bin_present && ! hide_susfs_persist_dir_hint && \
      ! hide_resolve_ksud >/dev/null 2>&1 && ! hide_nohello_available && \
      ! hide_folkpatch_available; then
    log_warn "hide: hide_allow=1 but no SuSFS/ksud/NoHello/FolkPatch; Magisk/APatch 请装 NoHello 或开 FolkPatch Umount"
  fi
  return 0
}

# 注入完成后对所有目标路径注册隐藏协助

# 注入完成后对所有目标路径注册隐藏协助
hide_assist_after_inject() {
  # 先清误建的 susfs4ksu 配置目录（无对应模块时）
  hide_cleanup_orphan_susfs_persist_dirs 2>/dev/null || true

  hide_assist_enabled || {
    # 仅当本模块曾写过隐藏状态 / 托管规则时才清理，避免「装了但关着」每次开机无谓调 ksud
    if hide_read_applied 2>/dev/null || \
        { [ -f "$NOHELLO_UMOUNT_FILE" ] && grep -qF "$NOHELLO_BEGIN_MARK" "$NOHELLO_UMOUNT_FILE" 2>/dev/null; } || \
        { [ -f "$FOLKPATCH_UMOUNT_FILE" ] && grep -qF "$FOLKPATCH_BEGIN_MARK" "$FOLKPATCH_UMOUNT_FILE" 2>/dev/null; } || \
        { [ -f "$SUSFS_TRY_UMOUNT_FILE" ] && grep -qE '/cacerts$' "$SUSFS_TRY_UMOUNT_FILE" 2>/dev/null; }; then
      hide_clear_applied
    fi
    return 0
  }
  hide_probe_cache_clear 2>/dev/null || true
  hide_ensure_ksud_umount_feature 2>/dev/null || true
  # 上游顺序：先 notify，再灌已落盘列表，再 add
  hide_ksud_notify_module_mounted 2>/dev/null || true
  hide_ksud_umount_apply_saved 2>/dev/null || true

  seen="|"
  for target in $(list_target_stores); do
    case "$seen" in *"|$target|"*) continue ;; esac
    seen="$seen$target|"
    hide_assist_for_target "$target"
  done

  # 按 init/zygote mountinfo 实况补登记
  mi=/proc/1/mountinfo
  if [ -f "$mi" ]; then
    for target in $(hide_collect_live_cacert_mounts "$mi"); do
      if is_certbridge_runtime_bind "$target" "$mi" 2>/dev/null || \
          is_tmpfs_cacert_overlay "$target" "$mi" 2>/dev/null; then
        case "$seen" in *"|$target|"*) continue ;; esac
        seen="$seen$target|"
        log_info "hide: register live mountinfo path ($target)"
        hide_assist_for_target "$target"
      fi
    done
  fi
  # 默认不进 zygote；仅 boot_bind_zygote/late_inject=1 时扫（减少 pidof/ns 痕迹）
  if [ "$(read_conf boot_bind_zygote 0)" = "1" ] || [ "$(read_conf late_inject 0)" = "1" ]; then
    for process in zygote zygote64; do
      for pid in $(pidof "$process" 2>/dev/null); do
        [ -f "/proc/$pid/mountinfo" ] || continue
        for target in $(hide_collect_live_cacert_mounts "/proc/$pid/mountinfo"); do
          if is_certbridge_runtime_bind "$target" "/proc/$pid/mountinfo" 2>/dev/null || \
              is_tmpfs_cacert_overlay "$target" "/proc/$pid/mountinfo" 2>/dev/null; then
            case "$seen" in *"|$target|"*) continue ;; esac
            seen="$seen$target|"
            log_info "hide: register zygote mountinfo path ($target)"
            hide_assist_for_target "$target"
          fi
        done
      done
    done
  fi

  # 全部路径登记完再落盘（umount save / feature save）
  hide_ksud_umount_persist 2>/dev/null || true
}
