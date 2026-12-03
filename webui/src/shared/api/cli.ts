import i18n from "@/shared/i18n";
import { PATHS } from "@/shared/config/paths";
import { exec } from "@/shared/api/ksu";
import { parseKv } from "@/shared/lib/parse";
import {
  CLI_TIMEOUT_MS,
  FLAG_ON,
  LOG_LINE_MAX,
  LOG_LINE_MIN,
  LOG_TAIL_LINES,
} from "@/shared/config/constants";
import type { FlagValue } from "@/shared/config/constants";
import type {
  BuiltinCertKind,
  CustomCertificate,
  ExecResult,
  Experimental14System,
  HotMountMode,
  MountMode,
  ModuleStatus,
  TmpfsStyle,
} from "@/entities/module/types";
import {
  DEVICE_INFO_SHELL,
  formatDeviceInfo,
  type DeviceInfo,
} from "@/shared/lib/device";
import { errorFromResult } from "@/shared/api/errors";
import { isCliFailure } from "@/shared/lib/cliResult";

const CUSTOM_LIST_PREFIX = "custom|";

export async function cli(args: string, timeoutMs?: number): Promise<ExecResult> {
  return exec(`sh '${PATHS.CLI}' ${args}`, timeoutMs);
}

export async function fetchStatus(
  liveOrMode: boolean | "quick" | "live" = false,
): Promise<ModuleStatus> {
  const mode =
    liveOrMode === true || liveOrMode === "live"
      ? "live"
      : liveOrMode === "quick"
        ? "quick"
        : "full";
  const result = await cli(
    mode === "live" ? "status --live" : mode === "quick" ? "status --quick" : "status",
    mode === "live" ? CLI_TIMEOUT_MS.IMPORT : undefined,
  );
  if (result.errno !== 0 && !result.stdout) {
    throw new Error(result.stderr || "status_failed");
  }
  return parseKv(result.stdout) as ModuleStatus;
}

/**
 * 完整 status 放到后台跑，桥立刻返回；轮询落盘结果。
 * 离开隐藏页时可 abort，避免堵死切 Tab。
 */
export async function fetchStatusDeferred(
  signal?: AbortSignal,
): Promise<ModuleStatus | null> {
  const out = PATHS.STATUS_FULL_OUT;
  const tmp = `${out}.tmp`;
  const stateDir = PATHS.STATE;
  await exec(
    `mkdir -p '${stateDir}' && rm -f '${out}' '${tmp}' && ` +
      `( sh '${PATHS.CLI}' status >'${tmp}' 2>/dev/null && mv -f '${tmp}' '${out}' || rm -f '${tmp}' ) >/dev/null 2>&1 &`,
    5_000,
  );
  const deadline = Date.now() + 45_000;
  while (Date.now() < deadline) {
    if (signal?.aborted) return null;
    const tick = await exec(
      `if [ -f '${out}' ]; then cat '${out}'; rm -f '${out}'; else echo '__pending__'; fi`,
      8_000,
    );
    if (signal?.aborted) return null;
    const text = String(tick.stdout || "");
    if (text.trim() === "__pending__") {
      await new Promise((r) => window.setTimeout(r, 280));
      continue;
    }
    if (!text.trim()) return null;
    return parseKv(text) as ModuleStatus;
  }
  return null;
}

export async function listCustom(): Promise<CustomCertificate[]> {
  const result = await cli("list_custom");
  const rows: CustomCertificate[] = [];
  for (const line of String(result.stdout || "").split("\n")) {
    if (!line.startsWith(CUSTOM_LIST_PREFIX)) continue;
    const parts = line.split("|");
    if (parts.length < 3) continue;
    rows.push({
      name: parts[1],
      display: parts.slice(2).join("|") || parts[1],
    });
  }
  return rows;
}

export async function toggleBuiltin(kind: BuiltinCertKind, value: FlagValue) {
  return cli(`toggle ${kind} ${value}`, CLI_TIMEOUT_MS.TOGGLE);
}

export async function syncAppSources(): Promise<{
  updated: number;
  kept: number;
  miss: number;
  rebootRequired: boolean;
}> {
  const result = await cli("sync_apps", CLI_TIMEOUT_MS.IMPORT);
  const kv = parseKv(result.stdout || "");
  return {
    updated: Number(kv.updated || 0),
    kept: Number(kv.kept || 0),
    miss: Number(kv.miss || 0),
    rebootRequired: kv.reboot_required === FLAG_ON,
  };
}

export async function setMountMode(mode: MountMode) {
  return cli(`set_mount_mode ${mode}`);
}

export async function setExperimental14System(mode: Experimental14System) {
  return cli(`set_experimental_14_system ${mode}`);
}

export async function setTmpfsStyle(style: TmpfsStyle) {
  return cli(`set_tmpfs_style ${style}`);
}

export async function setQuietProp(value: 0 | 1) {
  return cli(`set_quiet_prop ${value}`);
}

export async function installCustom(payload: string) {
  return cli(`install_custom '${payload}'`, CLI_TIMEOUT_MS.IMPORT);
}

export type AppPresetKind =
  "httpcanary" | "adguard" | "charles" | "mitmproxy" | "pcapdroid" | "httpglass" | "vnet";

export async function importAppPreset(kind: AppPresetKind) {
  return cli(`import_app_preset ${kind}`, CLI_TIMEOUT_MS.IMPORT);
}

export type AppliedFingerprint = {
  label: string;
  name: string;
  sha256: string;
  display: string;
};

export async function listAppliedFingerprints(): Promise<AppliedFingerprint[]> {
  const result = await cli("list_applied_fps", CLI_TIMEOUT_MS.IMPORT);
  const rows: AppliedFingerprint[] = [];
  for (const line of String(result.stdout || "").split("\n")) {
    if (!line.startsWith("fp|")) continue;
    const parts = line.split("|");
    if (parts.length < 4) continue;
    rows.push({
      label: parts[1] || "",
      name: parts[2] || "",
      sha256: parts[3] || "",
      display: parts.slice(4).join("|") || parts[1] || "",
    });
  }
  return rows;
}

export async function removeCustom(fileName: string) {
  return cli(`remove_custom '${fileName.replace(/'/g, "")}'`);
}

export async function certInfo(target: string) {
  return cli(`cert_info '${target.replace(/'/g, "")}'`);
}

export async function setHotAllow(value: FlagValue) {
  return cli(`set_hot_allow ${value}`);
}

export async function setHideAllow(value: FlagValue) {
  return cli(`set_hide_allow ${value}`);
}

export async function setZnHideAllow(value: FlagValue) {
  return cli(`set_zn_hide_allow ${value}`);
}

export async function setForceBindCapture(value: FlagValue) {
  return cli(`set_force_bind_capture ${value}`);
}

export async function setLateInject(value: FlagValue) {
  return cli(`set_late_inject ${value}`);
}

export async function setBootBindZygote(value: FlagValue) {
  return cli(`set_boot_bind_zygote ${value}`);
}

export async function setBootMultiApex(value: FlagValue) {
  return cli(`set_boot_multi_apex ${value}`);
}

export async function setServiceProbe(value: FlagValue) {
  return cli(`set_service_probe ${value}`);
}

export async function setUiLang(value: "system" | "zh-CN" | "en") {
  return cli(`set_ui_lang ${value}`);
}

function textToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]!);
  return btoa(binary);
}

export type ZnFilterMode = "blacklist" | "whitelist";
export type ZnListKind = "blacklist" | "whitelist";

function parseZnListBody(stdout: string, kinds: readonly [string, string][]): string {
  for (const [beginTag, endTag] of kinds) {
    const begin = stdout.indexOf(beginTag);
    const end = stdout.indexOf(endTag);
    if (begin < 0 || end < 0 || end <= begin) continue;
    return stdout
      .slice(begin + beginTag.length, end)
      .replace(/^\r?\n/, "")
      .replace(/\r?\n$/, "");
  }
  return "";
}

export async function setZnFilterMode(mode: ZnFilterMode) {
  return cli(`set_zn_filter_mode ${mode}`);
}

export async function getZnBlacklist(): Promise<string> {
  const result = await cli("get_zn_blacklist");
  if (result.errno && result.errno !== 0) return "";
  return parseZnListBody(result.stdout || "", [["begin_blacklist", "end_blacklist"]]);
}

export async function setZnBlacklist(text: string) {
  const payload = textToBase64(text);
  return cli(`set_zn_blacklist '${payload}'`, CLI_TIMEOUT_MS.IMPORT);
}

export async function getZnWhitelist(): Promise<string> {
  const result = await cli("get_zn_whitelist");
  if (result.errno && result.errno !== 0) return "";
  return parseZnListBody(result.stdout || "", [["begin_whitelist", "end_whitelist"]]);
}

export async function setZnWhitelist(text: string) {
  const payload = textToBase64(text);
  return cli(`set_zn_whitelist '${payload}'`, CLI_TIMEOUT_MS.IMPORT);
}

export async function getZnFilterList(kind: ZnListKind): Promise<string> {
  return kind === "whitelist" ? getZnWhitelist() : getZnBlacklist();
}

export async function setZnFilterList(kind: ZnListKind, text: string) {
  return kind === "whitelist" ? setZnWhitelist(text) : setZnBlacklist(text);
}

export async function setSslUnlockAllow(value: FlagValue) {
  return cli(`set_ssl_unlock_allow ${value}`);
}

export type SslUnlockAppsLoad = { ok: true; text: string } | { ok: false; error: string };

export async function getSslUnlockApps(): Promise<SslUnlockAppsLoad> {
  const result = await cli("get_ssl_unlock_apps");
  if (isCliFailure(result)) {
    return {
      ok: false,
      error: errorFromResult(result.stdout, result.stderr),
    };
  }
  return {
    ok: true,
    text: parseZnListBody(result.stdout || "", [
      ["begin_ssl_unlock_apps", "end_ssl_unlock_apps"],
    ]),
  };
}

export async function setSslUnlockApps(text: string) {
  const payload = textToBase64(text);
  return cli(`set_ssl_unlock_apps '${payload}'`, CLI_TIMEOUT_MS.IMPORT);
}

export async function hotMount(mode: HotMountMode, sdPath?: string) {
  const extra = sdPath ? ` '${sdPath.replace(/'/g, "")}'` : "";
  return cli(`hot_mount ${mode}${extra}`, CLI_TIMEOUT_MS.HOT_MOUNT);
}

export async function hotUnmount() {
  return cli("hot_unmount", CLI_TIMEOUT_MS.HOT_MOUNT);
}

export async function readLog(
  lineCount = LOG_TAIL_LINES,
): Promise<{ text: string; bytes: number }> {
  const safeCount = Math.max(LOG_LINE_MIN, Math.min(LOG_LINE_MAX, lineCount));
  // 合并展示：安装日志（保留）+ 运行日志（每开机清空）
  const result = await exec(
    `{
  i='${PATHS.INSTALL_LOG}'; r='${PATHS.RUNTIME_LOG}'
  ib=0; rb=0
  [ -f "$i" ] && ib=$(wc -c <"$i" 2>/dev/null | tr -d ' ')
  [ -f "$r" ] && rb=$(wc -c <"$r" 2>/dev/null | tr -d ' ')
  echo $((ib + rb))
  echo '---'
  if [ -s "$i" ]; then
    echo '==== install.log ===='
    tail -n ${safeCount} "$i" 2>/dev/null
    echo
  fi
  if [ -s "$r" ]; then
    echo '==== runtime.log ===='
    tail -n ${safeCount} "$r" 2>/dev/null
  fi
} || true`,
  );
  const rawOutput = result.stdout || "";
  const separatorIndex = rawOutput.indexOf("---");
  const byteHead = separatorIndex >= 0 ? rawOutput.slice(0, separatorIndex) : "";
  const text =
    separatorIndex >= 0
      ? rawOutput.slice(separatorIndex + 3).replace(/^\r?\n/, "")
      : rawOutput;
  const bytes = Number(String(byteHead).trim().split(/\s+/)[0] || 0) || 0;
  return { text, bytes };
}

export async function clearLog() {
  // 清空按钮：只清运行日志，保留最近一次安装记录
  return exec(`: > '${PATHS.RUNTIME_LOG}'`);
}

export async function rebootDevice() {
  return exec("svc power reboot || reboot");
}

export async function fetchDeviceInfo(): Promise<DeviceInfo> {
  const result = await exec(DEVICE_INFO_SHELL);
  if (result.errno === -1 && /no_bridge|no_ksu_bridge/.test(result.stderr || "")) {
    const noBridge = i18n.t("ui.noBridge", { ns: "webui" });
    return { label: noBridge, name: noBridge };
  }
  return formatDeviceInfo(result.stdout);
}

/** @deprecated 优先用 fetchDeviceInfo；保留给只要顶栏文案的调用 */
export async function fetchDeviceLabel(): Promise<string> {
  return (await fetchDeviceInfo()).label;
}
