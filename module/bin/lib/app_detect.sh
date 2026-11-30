#!/system/bin/sh
# 已安装抓包 App 的 CA 路径探测（不含导入 / 解析）
#
# 安装脚本与 WebUI/CLI 共用本文件。
# 差异仅在于进程 mount ns：安装多在管理器隔离 ns，其它 App 私有目录可能不可见；
# WebUI 也常在隔离 ns。需经 init ns / 目标进程 root 探测并拷出（ensure_readable_cert_file）。

_app_cert_in_init_ns() {
  p="$1"
  [ -n "$p" ] || return 1
  command -v nsenter >/dev/null 2>&1 || return 1
  [ -d /proc/1/ns/mnt ] || return 1
  nsenter --mount=/proc/1/ns/mnt -- test -f "$p" 2>/dev/null
}

# 保证当前 ns 可读：本 ns 直接返回；否则从 init ns 拷到外部目录
ensure_readable_cert_file() {
  src="$1"
  [ -n "$src" ] || return 1
  if [ -f "$src" ] && [ -r "$src" ]; then
    echo "$src"
    return 0
  fi
  # status 热路径可关 init 探测
  [ "${_APP_CERT_TRY_INIT_NS:-1}" != "0" ] || return 1
  _app_cert_in_init_ns "$src" || return 1
  probe_dir="${CB_EXT_DIR:-/data/adb/certbridge}/live_probe"
  mkdir -p "$probe_dir" 2>/dev/null || {
    probe_dir="${DATADIR:-/data/local/tmp}/live_probe"
    mkdir -p "$probe_dir" 2>/dev/null || return 1
  }
  tag=$(echo "$src" | cksum 2>/dev/null | awk '{print $1}')
  [ -n "$tag" ] || tag="x"
  dest="$probe_dir/ns_${tag}.crt"
  nsenter --mount=/proc/1/ns/mnt -- cat "$src" >"$dest" 2>/dev/null || {
    rm -f "$dest"
    return 1
  }
  [ -s "$dest" ] || {
    rm -f "$dest"
    return 1
  }
  chmod 0644 "$dest" 2>/dev/null
  echo "$dest"
}

_app_cert_first_existing() {
  for p in "$@"; do
    [ -n "$p" ] || continue
    if readable=$(ensure_readable_cert_file "$p" 2>/dev/null); then
      echo "$readable"
      return 0
    fi
  done
  return 1
}

# 管理器隔离 ns 下，经正在运行的目标 App 的 /proc/<pid>/root 读私有文件
_app_cert_via_pkg_proc() {
  pkg="$1"
  shift
  [ -n "$pkg" ] || return 1
  pids=$(pidof "$pkg" 2>/dev/null) || return 1
  [ -n "$pids" ] || return 1
  for pid in $pids; do
    [ -d "/proc/$pid/root" ] || continue
    for rel in "$@"; do
      [ -n "$rel" ] || continue
      for base in \
        "/proc/$pid/root/data/user/0/$pkg" \
        "/proc/$pid/root/data/data/$pkg" \
        "/proc/$pid/root/data/user_ce/0/$pkg"; do
        p="$base/$rel"
        if [ -f "$p" ] && [ -r "$p" ]; then
          echo "$p"
          return 0
        fi
      done
    done
  done
  return 1
}

# 在包数据目录下按文件名浅层查找（本 ns + init ns）；应对路径微调 / Android 14+ 布局变化
_app_cert_find_named() {
  name="$1"
  shift
  [ -n "$name" ] || return 1
  for root in "$@"; do
    [ -n "$root" ] || continue
    if [ -d "$root" ]; then
      hit=$(find "$root" -maxdepth 4 -type f -name "$name" 2>/dev/null | head -n 1)
      if [ -n "$hit" ]; then
        if readable=$(ensure_readable_cert_file "$hit" 2>/dev/null); then
          echo "$readable"
          return 0
        fi
      fi
    fi
    if [ "${_APP_CERT_TRY_INIT_NS:-1}" != "0" ] && \
        command -v nsenter >/dev/null 2>&1 && [ -d /proc/1/ns/mnt ]; then
      hit=$(nsenter --mount=/proc/1/ns/mnt -- \
        find "$root" -maxdepth 4 -type f -name "$name" 2>/dev/null | head -n 1)
      if [ -n "$hit" ]; then
        if readable=$(ensure_readable_cert_file "$hit" 2>/dev/null); then
          echo "$readable"
          return 0
        fi
      fi
    fi
  done
  return 1
}

_app_cert_pkg_roots() {
  pkg="$1"
  [ -n "$pkg" ] || return 1
  echo "/data/user/0/$pkg"
  echo "/data/data/$pkg"
  echo "/data/user_ce/0/$pkg"
  echo "/storage/emulated/0/Android/data/$pkg"
  echo "/data/media/0/Android/data/$pkg"
}

# 查找已安装抓包 App 导出的 CA 路径
# try_init_ns：1=本 ns 没有时经 init mount ns 再探（WebUI/安装需要）；0=仅本 ns（status 轻量）
find_live_app_cert() {
  kind="$1"
  try_init_ns="${2:-1}"
  _APP_CERT_TRY_INIT_NS="$try_init_ns"
  case "$kind" in
    reqable)
      # 固定候选：旧 reqable-root.crt + 新版 reqable-ca.crt；
      # 含 /data/data、user_ce、外置 Android/data，以及有无 certificate/ 子目录
      if path=$(_app_cert_first_existing \
        "/data/user/0/com.reqable.android/files/certificate/reqable-ca.crt" \
        "/data/user/0/com.reqable.android.pro/files/certificate/reqable-ca.crt" \
        "/data/data/com.reqable.android/files/certificate/reqable-ca.crt" \
        "/data/data/com.reqable.android.pro/files/certificate/reqable-ca.crt" \
        "/data/user/0/com.reqable.android/files/certificate/reqable-root.crt" \
        "/data/user/0/com.reqable.android.pro/files/certificate/reqable-root.crt" \
        "/data/data/com.reqable.android/files/certificate/reqable-root.crt" \
        "/data/data/com.reqable.android.pro/files/certificate/reqable-root.crt" \
        "/storage/emulated/0/Android/data/com.reqable.android/files/certificate/reqable-ca.crt" \
        "/storage/emulated/0/Android/data/com.reqable.android.pro/files/certificate/reqable-ca.crt" \
        "/data/media/0/Android/data/com.reqable.android/files/certificate/reqable-ca.crt" \
        "/data/media/0/Android/data/com.reqable.android.pro/files/certificate/reqable-ca.crt" \
        "/storage/emulated/0/Android/data/com.reqable.android/files/certificate/reqable-root.crt" \
        "/storage/emulated/0/Android/data/com.reqable.android.pro/files/certificate/reqable-root.crt" \
        "/data/media/0/Android/data/com.reqable.android/files/certificate/reqable-root.crt" \
        "/data/media/0/Android/data/com.reqable.android.pro/files/certificate/reqable-root.crt" \
        "/storage/emulated/0/Android/data/com.reqable.android/files/reqable-ca.crt" \
        "/storage/emulated/0/Android/data/com.reqable.android.pro/files/reqable-ca.crt" \
        "/data/media/0/Android/data/com.reqable.android/files/reqable-ca.crt" \
        "/data/media/0/Android/data/com.reqable.android.pro/files/reqable-ca.crt" \
        "/storage/emulated/0/Android/data/com.reqable.android/files/reqable-root.crt" \
        "/storage/emulated/0/Android/data/com.reqable.android.pro/files/reqable-root.crt" \
        "/data/media/0/Android/data/com.reqable.android/files/reqable-root.crt" \
        "/data/media/0/Android/data/com.reqable.android.pro/files/reqable-root.crt"); then
        echo "$path"
        return 0
      fi
      # 管理器隔离 ns：经运行中的 Reqable 进程视图读取
      if path=$(_app_cert_via_pkg_proc com.reqable.android \
          "files/certificate/reqable-ca.crt" "files/certificate/reqable-root.crt" \
          "files/reqable-ca.crt" "files/reqable-root.crt") || \
         path=$(_app_cert_via_pkg_proc com.reqable.android.pro \
          "files/certificate/reqable-ca.crt" "files/certificate/reqable-root.crt" \
          "files/reqable-ca.crt" "files/reqable-root.crt"); then
        echo "$path"
        return 0
      fi
      # 浅层按文件名搜索（路径再变也能捡到）
      for _pkg in com.reqable.android com.reqable.android.pro; do
        # shellcheck disable=SC2046
        if path=$(_app_cert_find_named reqable-ca.crt $(_app_cert_pkg_roots "$_pkg")) || \
           path=$(_app_cert_find_named reqable-root.crt $(_app_cert_pkg_roots "$_pkg")); then
          echo "$path"
          return 0
        fi
      done
      return 1
      ;;
    proxypin)
      # Flutter getApplicationSupportDirectory：files/ 或历史 app_flutter/
      if path=$(_app_cert_first_existing \
        "/data/user/0/com.network.proxy/files/ca.crt" \
        "/data/user/0/com.wangyu.proxypin/files/ca.crt" \
        "/data/data/com.network.proxy/files/ca.crt" \
        "/data/data/com.wangyu.proxypin/files/ca.crt" \
        "/data/user/0/com.network.proxy/app_flutter/ca.crt" \
        "/data/user/0/com.wangyu.proxypin/app_flutter/ca.crt" \
        "/data/data/com.network.proxy/app_flutter/ca.crt" \
        "/data/data/com.wangyu.proxypin/app_flutter/ca.crt" \
        "/storage/emulated/0/Android/data/com.network.proxy/files/ca.crt" \
        "/storage/emulated/0/Android/data/com.wangyu.proxypin/files/ca.crt" \
        "/data/media/0/Android/data/com.network.proxy/files/ca.crt" \
        "/data/media/0/Android/data/com.wangyu.proxypin/files/ca.crt" \
        "/storage/emulated/0/Download/ProxyPinCA.crt" \
        "/storage/emulated/0/Download/ProxyPinCA.pem" \
        "/data/media/0/Download/ProxyPinCA.crt" \
        "/sdcard/Download/ProxyPinCA.crt"); then
        echo "$path"
        return 0
      fi
      if path=$(_app_cert_via_pkg_proc com.network.proxy \
          "files/ca.crt" "app_flutter/ca.crt") || \
         path=$(_app_cert_via_pkg_proc com.wangyu.proxypin \
          "files/ca.crt" "app_flutter/ca.crt"); then
        echo "$path"
        return 0
      fi
      for _pkg in com.network.proxy com.wangyu.proxypin; do
        # shellcheck disable=SC2046
        if path=$(_app_cert_find_named ca.crt $(_app_cert_pkg_roots "$_pkg")); then
          echo "$path"
          return 0
        fi
      done
      return 1
      ;;
    httpcanary)
      _app_cert_first_existing \
        "/data/user/0/com.guoshi.httpcanary/cache/HttpCanary.pem" \
        "/data/user/0/com.guoshi.httpcanary.premium/cache/HttpCanary.pem" \
        "/data/data/com.guoshi.httpcanary/cache/HttpCanary.pem" \
        "/data/data/com.guoshi.httpcanary.premium/cache/HttpCanary.pem"
      ;;
    adguard)
      # adguardcert：仅从用户库取 Personal（hash 0f4ed297）
      find_adguard_cert_by_role personal
      ;;
    charles)
      _app_cert_first_existing \
        "/storage/emulated/0/Download/charles-ssl-proxying-certificate.pem" \
        "/storage/emulated/0/Download/charles-proxy-ssl-proxying-certificate.pem" \
        "/data/media/0/Download/charles-ssl-proxying-certificate.pem" \
        "/sdcard/Download/charles-ssl-proxying-certificate.pem" \
        "/storage/emulated/0/Documents/charles-ssl-proxying-certificate.pem" \
        "/data/local/tmp/charles-ssl-proxying-certificate.pem"
      ;;
    mitmproxy)
      _app_cert_first_existing \
        "/storage/emulated/0/Download/mitmproxy-ca-cert.pem" \
        "/storage/emulated/0/Download/mitmproxy-ca-cert.cer" \
        "/data/media/0/Download/mitmproxy-ca-cert.pem" \
        "/sdcard/Download/mitmproxy-ca-cert.pem" \
        "/storage/emulated/0/Documents/mitmproxy-ca-cert.pem" \
        "/data/local/tmp/mitmproxy-ca-cert.pem" \
        "/data/data/org.mitmproxy.android/files/mitmproxy-ca-cert.pem"
      ;;
    pcapdroid)
      _app_cert_first_existing \
        "/data/user/0/com.emanuelef.remote_capture/files/cacert.pem" \
        "/data/user/0/com.emanuelef.remote_capture/files/ca.crt" \
        "/data/data/com.emanuelef.remote_capture/files/cacert.pem" \
        "/data/data/com.emanuelef.remote_capture/files/ca.crt" \
        "/storage/emulated/0/Download/PCAPdroid_CA.crt" \
        "/storage/emulated/0/Download/PCAPdroid_CA.pem" \
        "/sdcard/Download/PCAPdroid_CA.crt"
      ;;
    *) return 1 ;;
  esac
}

app_cert_label() {
  case "$1" in
    reqable) echo "Reqable" ;;
    proxypin) echo "ProxyPin" ;;
    httpcanary) echo "HttpCanary" ;;
    adguard) echo "ADGuard" ;;
    charles) echo "Charles" ;;
    mitmproxy) echo "mitmproxy" ;;
    pcapdroid) echo "PCAPdroid" ;;
    *) echo "$1" ;;
  esac
}

# 官方 adguardcert：Personal subject hash 固定为 0f4ed297（CN=AdGuard Personal CA）
# Intermediate 常见 hash 47ec1af8（CN=AdGuard Intermediate CA）；仅用于识别/禁挂系统，不代装
ADGUARD_PERSONAL_HASH=0f4ed297
ADGUARD_INTERMEDIATE_HASH=47ec1af8

# 用户库中取某 hash 的最新一条（.N 最大），对齐 adguardcert 选证逻辑
_adguard_user_store_latest_by_hash() {
  ag_hash="$1"
  [ -n "$ag_hash" ] || return 1
  latest=""
  latest_n=-1
  for path in /data/misc/user/*/cacerts-added/"${ag_hash}".*; do
    [ -f "$path" ] || continue
    base=${path##*/}
    n=${base##*.}
    case "$n" in
      '' | *[!0-9]*) continue ;;
    esac
    if [ "$n" -gt "$latest_n" ] 2>/dev/null; then
      latest_n=$n
      latest=$path
    fi
  done
  [ -n "$latest" ] || return 1
  echo "$latest"
}

# 用户库中按 subject/issuer 名找 Intermediate（hash 非固定时的兜底）
_adguard_user_store_find_intermediate_by_name() {
  openssl_cmd=$(find_openssl 2>/dev/null) || return 1
  for path in /data/misc/user/*/cacerts-added/*; do
    [ -f "$path" ] || continue
    base=${path##*/}
    case "$base" in
      "${ADGUARD_PERSONAL_HASH}".*) continue ;;
    esac
    inform=""
    if $openssl_cmd x509 -inform DER -in "$path" -noout >/dev/null 2>&1; then
      inform="-inform DER"
    elif $openssl_cmd x509 -in "$path" -noout >/dev/null 2>&1; then
      inform=""
    else
      continue
    fi
    blob=$($openssl_cmd x509 $inform -in "$path" -noout -subject -issuer -nameopt RFC2253 2>/dev/null) || continue
    case "$blob" in
      *[Aa][Dd][Gg]uard*|*ADGuard*|*Adguard*) ;;
      *) continue ;;
    esac
    case "$blob" in
      *[Ii]ntermediate*)
        echo "$path"
        return 0
        ;;
    esac
  done
  return 1
}

# 按角色查找 AdGuard CA：仅扫用户信任库（不扫 App files/）
# personal | intermediate
find_adguard_cert_by_role() {
  want="$1"
  case "$want" in personal|intermediate) ;; *) return 1 ;; esac
  if [ "$want" = "personal" ]; then
    path=$(_adguard_user_store_latest_by_hash "$ADGUARD_PERSONAL_HASH" 2>/dev/null) || return 1
    readable=$(ensure_readable_cert_file "$path" 2>/dev/null) || return 1
    echo "$readable"
    return 0
  fi
  path=$(_adguard_user_store_latest_by_hash "$ADGUARD_INTERMEDIATE_HASH" 2>/dev/null) || path=""
  if [ -z "$path" ]; then
    path=$(_adguard_user_store_find_intermediate_by_name 2>/dev/null) || return 1
  fi
  readable=$(ensure_readable_cert_file "$path" 2>/dev/null) || return 1
  echo "$readable"
  return 0
}

# AdGuard CA 角色（对齐官方 adguardcert / 双证设计）
# stdout: personal | intermediate | unknown
classify_adguard_ca_file() {
  f="$1"
  [ -n "$f" ] && [ -f "$f" ] || {
    echo unknown
    return 1
  }
  base=${f##*/}
  case "$base" in
    "${ADGUARD_PERSONAL_HASH}".* | "${ADGUARD_PERSONAL_HASH}")
      echo personal
      return 0
      ;;
    "${ADGUARD_INTERMEDIATE_HASH}".* | "${ADGUARD_INTERMEDIATE_HASH}")
      echo intermediate
      return 0
      ;;
    *[Ii]ntermediate*)
      echo intermediate
      return 0
      ;;
    *[Pp]ersonal*)
      echo personal
      return 0
      ;;
  esac
  openssl_cmd=$(find_openssl 2>/dev/null) || {
    echo unknown
    return 0
  }
  inform=""
  if $openssl_cmd x509 -in "$f" -noout >/dev/null 2>&1; then
    inform=""
  elif $openssl_cmd x509 -inform DER -in "$f" -noout >/dev/null 2>&1; then
    inform="-inform DER"
  else
    echo unknown
    return 0
  fi
  subject=$($openssl_cmd x509 $inform -in "$f" -noout -subject -nameopt RFC2253 2>/dev/null | sed 's/^subject=//')
  issuer=$($openssl_cmd x509 $inform -in "$f" -noout -issuer -nameopt RFC2253 2>/dev/null | sed 's/^issuer=//')
  blob=$(printf '%s %s' "$subject" "$issuer")
  case "$blob" in
    *[Aa][Dd][Gg]uard*|*ADGuard*|*Adguard*) ;;
    *)
      echo unknown
      return 0
      ;;
  esac
  case "$blob" in
    *[Ii]ntermediate*)
      echo intermediate
      return 0
      ;;
    *[Pp]ersonal*)
      echo personal
      return 0
      ;;
  esac
  # Personal CA 自签；Intermediate 为交叉签名（issuer≠subject）
  if [ -n "$subject" ] && [ "$subject" = "$issuer" ]; then
    echo personal
    return 0
  fi
  if [ -n "$subject" ] && [ -n "$issuer" ] && [ "$subject" != "$issuer" ]; then
    echo intermediate
    return 0
  fi
  echo unknown
}

# 系统库导入前拦截 Intermediate（须留在用户库，由 AdGuard App 安装）
# 成功（可导入系统）返回 0；拒绝返回 1 并在 stderr 写原因
adguard_allow_system_import() {
  f="$1"
  case "$(classify_adguard_ca_file "$f")" in
    intermediate)
      echo "AdGuard Intermediate CA 应留在用户库，勿导入系统库" >&2
      return 1
      ;;
  esac
  return 0
}

# 目标目录是否已有与 src 同指纹的 CA（系统自定义区）
_dir_has_same_cert() {
  src="$1"
  dest_dir="$2"
  [ -d "$dest_dir" ] || return 1
  src_fp=$(cert_fingerprint_sha256 "$src" 2>/dev/null) || return 1
  [ -n "$src_fp" ] || return 1
  for c in "$dest_dir"/*.*; do
    [ -f "$c" ] || continue
    case "$c" in *.meta) continue ;; esac
    cfp=$(cert_fingerprint_sha256 "$c" 2>/dev/null) || continue
    [ "$cfp" = "$src_fp" ] && {
      echo "${c##*/}"
      return 0
    }
  done
  return 1
}

# AdGuard：对齐官方 adguardcert——从用户库提升 Personal → 系统自定义
# Intermediate 须已由 AdGuard 装进用户库；本模块不代装、不搬进系统
# stdout：若干 key=value（ok / system_file / system_unchanged / user_* / …）
# 保留函数名以兼容安装 / 同步 / 预设调用方
adguard_install_dual_certs() {
  system_dir="${1:-$CUSTOM_DIR}"
  # $2 曾为 uid；现仅兼容占位，选证已扫全部 /data/misc/user/*/cacerts-added
  personal=$(find_adguard_cert_by_role personal 2>/dev/null) || personal=""
  if [ -z "$personal" ]; then
    echo "error=adguard_certs_not_found"
    echo "hint=请先在 AdGuard「安全证书」将 Personal CA（及 Intermediate）安装到系统用户信任库，再同步/预设"
    return 1
  fi
  if ! find_openssl >/dev/null 2>&1; then
    echo "error=openssl_unavailable"
    return 1
  fi
  if ! adguard_allow_system_import "$personal" 2>/dev/null; then
    echo "error=adguard_personal_invalid"
    echo "path=$personal"
    return 1
  fi
  # 与官方模块一致：清掉「禁用」标记，避免应用仍拒绝
  rm -f /data/misc/user/*/cacerts-removed/"${ADGUARD_PERSONAL_HASH}".* 2>/dev/null
  mkdir -p "$system_dir" 2>/dev/null
  if existing=$(_dir_has_same_cert "$personal" "$system_dir" 2>/dev/null); then
    echo "system_unchanged=1"
    echo "system_file=$existing"
    echo "system_path=$personal"
  else
    sys_name=$(import_ca_into_dir "$personal" "$system_dir" "ADGuard Personal CA") || {
      echo "error=system_import_failed"
      echo "path=$personal"
      return 1
    }
    echo "system_file=$sys_name"
    echo "system_path=$personal"
  fi
  intermediate=$(find_adguard_cert_by_role intermediate 2>/dev/null) || intermediate=""
  if [ -n "$intermediate" ]; then
    user_ca_record_system_mount_deny "$intermediate" 2>/dev/null || true
    echo "user_unchanged=1"
    echo "user_path=$intermediate"
    echo "user_system_mount=forbid"
  else
    echo "user_skip=1"
    echo "hint_user=用户库未见 Intermediate；请在 AdGuard「安全证书」中安装，否则 Chrome 等可能仍受 CT 影响"
  fi
  echo "ok=1"
  return 0
}

optional_custom_app_kinds() {
  echo "httpcanary adguard charles mitmproxy pcapdroid"
}
