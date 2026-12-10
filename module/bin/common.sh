#!/system/bin/sh
# CertBridge 公共入口：路径初始化 + 按场景加载 lib/*
# 其它脚本统一：. "$MODDIR/bin/common.sh"
# 可选：CERTBRIDGE_PROFILE=install|runtime（默认 runtime）

certbridge_resolve_moddir() {
  local script="${1:-$0}"
  local base="${script%/*}"
  case "$base" in
    */bin) echo "${base%/*}" ;;
    */bin/lib) echo "${base%/bin/lib}" ;;
    *) echo "$base" ;;
  esac
}

certbridge_init_paths() {
  MODDIR="${MODDIR:-$(certbridge_resolve_moddir "$1")}"
  BINDIR="$MODDIR/bin"
  LIBDIR="$BINDIR/lib"
  CONFDIR="$MODDIR/config"
  DATADIR="$MODDIR/data"
  STATEDIR="$DATADIR/state"
  CERT_POOL="$MODDIR/certs"
  BUILTIN_DIR="$CERT_POOL/builtin"
  # 兼容旧路径；工作副本 / 快照在模块外（见 cert_sources.sh）
  MODULE_SOURCES_DIR="$CERT_POOL/sources"
  CUSTOM_DIR="$CERT_POOL/custom"
  GEN_ROOT="$CERT_POOL/generation"
  GEN_CURRENT="$GEN_ROOT/current"
  GEN_CERTS="$GEN_CURRENT/cacerts"
  GEN_ACTIVE_BOOT="$GEN_ROOT/active-boot-id"
  CONF="$CONFDIR/certs.conf"
  # 双日志：安装过程 vs 开机/运行时（勿混写）
  INSTALL_LOG_FILE="$DATADIR/install.log"
  RUNTIME_LOG_FILE="$DATADIR/runtime.log"
  # 默认写入 runtime；install / post-fs 会切换通道
  LOG_CHANNEL="${LOG_CHANNEL:-runtime}"
  LOG_FILE="$RUNTIME_LOG_FILE"
  APPLIED_MAP="$STATEDIR/applied-certs.list"
  APPLIED_CONF="$STATEDIR/applied.conf"
  SOURCE_META="$STATEDIR/source.meta"
  PENDING_FILE="$STATEDIR/reboot-required"
  # 开关 + 证书字节 + 写锁：模块外，避开叠层假写/卡死
  CB_EXT_DIR="${CB_EXT_DIR:-/data/adb/certbridge}"
  SOURCES_DIR="$CB_EXT_DIR/addon-sources"
  STASH_DIR="$CB_EXT_DIR/source-stash"
  USER_CONF="$CB_EXT_DIR/user.conf"
  USER_CONF_LEGACY="$STATEDIR/user.conf"
  LOCK_DIR="$CB_EXT_DIR/write.lock"
  LOCK_OWNER="$LOCK_DIR/owner"
  INSTALL_BOOT_FILE="$STATEDIR/install-boot-id"
  RUNTIME_STATUS_FILE="$STATEDIR/runtime-status.conf"
  BOOT_EPOCH_FILE="$STATEDIR/boot-epoch"
  ROOT_CACHE_FILE="$STATEDIR/root-impl.cache"
  APEX_CACERTS="/apex/com.android.conscrypt/cacerts"
  SYSTEM_CACERTS="/system/etc/security/cacerts"
  # 默认 /dev 短路径（无品牌前缀）；最终以 certs.conf 的 tmpfs_style 为准
  RUNTIME_MOUNT_ROOT="/dev/.fs0"
  HOT_RUNTIME_ROOT="/dev/.fs1"
  MIN_SAFE_CERTS=10
  MAX_CUSTOM_BYTES=65536
}

# 外部目录空则删掉，避免 /data/adb 下残留空文件夹
cb_ext_rmdir_if_empty() {
  [ -n "${CB_EXT_DIR:-}" ] || CB_EXT_DIR="/data/adb/certbridge"
  rmdir "$CB_EXT_DIR" 2>/dev/null
  return 0
}

certbridge_load_lib() {
  name="$1"
  # shellcheck disable=SC1090
  . "$LIBDIR/$name"
}

# 证书域公共库（探测 / 解析 / 来源）
certbridge_load_cert_domain() {
  certbridge_load_lib openssl.sh
  certbridge_load_lib certs.sh
  certbridge_load_lib app_detect.sh
  certbridge_load_lib cert_parse.sh
  certbridge_load_lib cert_user_store.sh
  certbridge_load_lib cert_sources.sh
  certbridge_load_lib cert_optional.sh
}

certbridge_load_libs_install() {
  certbridge_load_lib log.sh
  certbridge_load_lib conf.sh
  certbridge_load_lib i18n.sh
  certbridge_load_lib keys.sh
  certbridge_load_cert_domain
  certbridge_load_lib store.sh
  certbridge_load_lib install_flow.sh
}

certbridge_load_libs_runtime() {
  # keys.sh 仅安装用；Action / service / WebUI 后端不加载
  certbridge_load_lib log.sh
  certbridge_load_lib conf.sh
  certbridge_load_lib i18n.sh
  certbridge_load_lib lock.sh
  certbridge_load_lib store.sh
  certbridge_load_cert_domain
  certbridge_load_lib verify.sh
  certbridge_load_lib generation.sh
  certbridge_load_lib status.sh
  certbridge_load_lib inject_diag.sh
  # 挂载隐藏为可选组件：未安装时不加载，并提供空实现避免调用点报错
  if [ -f "$LIBDIR/hide_assist.sh" ]; then
    certbridge_load_lib hide_assist.sh
  else
    hide_assist_enabled() { return 1; }
    hide_assist_for_target() { return 0; }
    hide_assist_after_inject() { return 0; }
    hide_reregister_apex_umount() { return 0; }
    hide_cleanup_orphan_susfs_persist_dirs() { return 0; }
    emit_hide_status() {
      echo "hide_supported=0"
      echo "hide_allow=0"
      echo "stage_root=$RUNTIME_MOUNT_ROOT"
      echo "hide_susfs=0"
      echo "hide_susfs_version="
      echo "hide_susfs_lkm=0"
      echo "hide_ksud_umount=0"
      echo "hide_nohello=0"
      echo "hide_folkpatch=0"
      echo "hide_folkpatch_service=0"
      echo "hide_assistants=none"
      echo "hide_assistants_label=$(i18n_msg status.hide_provider_none 2>/dev/null || echo none)"
      echo "hide_provider=none"
      echo "hide_provider_label=$(i18n_msg status.hide_provider_none 2>/dev/null || echo none)"
      echo "hide_applied=0"
      echo "hide_summary=$(i18n_msg status.hide_summary_none 2>/dev/null || echo none)"
    }
  fi
  # Zygisk / 安装档案 / 底座探测 → profile_status.sh
  certbridge_load_lib profile_status.sh
  i18n_load >/dev/null 2>&1 || true
}

certbridge_init_paths "$0"

if [ -n "$CERTBRIDGE_LIBS_LOADED" ]; then
  return 0 2>/dev/null || exit 0
fi

if [ ! -d "$LIBDIR" ]; then
  echo "[CertBridge] 缺少 bin/lib，请重新安装模块" >&2
  return 1 2>/dev/null || exit 1
fi

CERTBRIDGE_PROFILE="${CERTBRIDGE_PROFILE:-runtime}"
case "$CERTBRIDGE_PROFILE" in
  install) certbridge_load_libs_install ;;
  runtime|*) certbridge_load_libs_runtime ;;
esac
# conf.sh 已加载后：先自愈 Magisk+sed -i 偶发 NUL，再迁旧键、覆盖 tmpfs 根
heal_conf_nul_files 2>/dev/null || true
migrate_experimental_14_system_conf 2>/dev/null || true
apply_tmpfs_style
CERTBRIDGE_LIBS_LOADED="$CERTBRIDGE_PROFILE"

# pidprobe：正式包无此文件时为空操作；debug 包带 bin/pidprobe.sh 时可开启打点
_pidprobe() { :; }
_pidprobe_init() { :; }
_pidprobe_done() { :; }
if [ -f "${BINDIR:-$MODDIR/bin}/pidprobe.sh" ]; then
  # shellcheck disable=SC1090
  . "${BINDIR:-$MODDIR/bin}/pidprobe.sh"
fi
