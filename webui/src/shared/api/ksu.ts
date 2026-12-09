import {
  exec as ksuExec,
  io,
  isKsuWebui,
  pm,
  spawn as ksuSpawn,
  toast as ksuToast,
} from "kernelsu-alt";
import type { ExecResult } from "@/entities/module/types";
import { CLI_TIMEOUT_MS } from "@/shared/config/constants";
import { haptic, type HapticKind } from "@/shared/lib/haptic";
import { showSnack, type SnackTone } from "@/shared/lib/snack";

export { io, pm };

type KsuBridge = {
  exec: (cmd: string, optsOrCb: string | object, cb?: string) => void;
  spawn?: unknown;
  toast?: (msg: string) => void;
};

/**
 * SukiSU / KernelSU / MMRL 可能把桥挂在全局绑定或 window.* 上；
 * 优先标准 kernelsu-alt，非标桥名（$CertBridge / mmrl）作为兜底。
 */
export function getBridge(): KsuBridge | undefined {
  const win = window as unknown as Window & Record<string, unknown>;
  const candidates: unknown[] = [
    typeof ksu !== "undefined" ? ksu : undefined,
    win.ksu,
    win.$ksu,
    win.$CertBridge,
    win.mmrl,
  ];
  for (const key of Object.keys(win)) {
    if (key.charAt(0) !== "$") continue;
    candidates.push(win[key]);
  }
  for (const api of candidates) {
    if (api && typeof (api as KsuBridge).exec === "function") {
      return api as KsuBridge;
    }
  }
  return undefined;
}

export function hasBridge(): boolean {
  return isKsuWebui() || Boolean(getBridge());
}

export function exec(
  cmd: string,
  timeoutMs: number = CLI_TIMEOUT_MS.DEFAULT,
): Promise<ExecResult> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (result: ExecResult) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };

    const timer = window.setTimeout(() => {
      finish({ errno: -2, stdout: "", stderr: "timeout" });
    }, timeoutMs);

    if (isKsuWebui()) {
      ksuExec(cmd)
        .then((res) => {
          clearTimeout(timer);
          finish({
            errno: typeof res.errno === "number" ? res.errno : 0,
            stdout: res.stdout == null ? "" : String(res.stdout),
            stderr: res.stderr == null ? "" : String(res.stderr),
          });
        })
        .catch((error: unknown) => {
          clearTimeout(timer);
          finish({ errno: -1, stdout: "", stderr: String(error) });
        });
      return;
    }

    const bridge = getBridge();
    if (!bridge) {
      clearTimeout(timer);
      finish({ errno: -1, stdout: "", stderr: "no_bridge" });
      return;
    }

    const cb = `cb_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    const win = window as unknown as Window & Record<string, unknown>;
    win[cb] = (errno: number, stdout: string, stderr: string) => {
      clearTimeout(timer);
      delete win[cb];
      finish({
        errno: typeof errno === "number" ? errno : 0,
        stdout: stdout == null ? "" : String(stdout),
        stderr: stderr == null ? "" : String(stderr),
      });
    };

    try {
      bridge.exec(cmd, "{}", cb);
    } catch (error) {
      try {
        bridge.exec(cmd, cb as unknown as string);
      } catch (error2) {
        clearTimeout(timer);
        delete win[cb];
        finish({ errno: -1, stdout: "", stderr: String(error2 || error) });
      }
    }
  });
}

/**
 * 非阻塞执行长耗时 shell 命令（底层使用 kernelsu-alt 的 spawn，避免冻结 WebUI 界面）。
 * 不支持 spawn 时自动降级到 exec。
 */
export function spawnExec(
  cmd: string,
  timeoutMs: number = CLI_TIMEOUT_MS.DEFAULT,
): Promise<ExecResult> {
  if (!isKsuWebui()) {
    return exec(cmd, timeoutMs);
  }
  const rawKsu = (globalThis as unknown as { ksu?: { spawn?: unknown } }).ksu;
  if (typeof rawKsu?.spawn !== "function") {
    return exec(cmd, timeoutMs);
  }

  return new Promise((resolve) => {
    let settled = false;
    let stdout = "";
    let stderr = "";
    const finish = (result: ExecResult) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };

    const timer = window.setTimeout(() => {
      finish({ errno: -2, stdout, stderr: stderr || "timeout" });
    }, timeoutMs);

    try {
      const child = ksuSpawn("sh", ["-c", cmd]);
      child.stdout.on("data", (chunk: string) => {
        stdout += chunk;
      });
      child.stderr.on("data", (chunk: string) => {
        stderr += chunk;
      });
      child.on("exit", (code: number) => {
        clearTimeout(timer);
        finish({ errno: typeof code === "number" ? code : 0, stdout, stderr });
      });
      child.on("error", (err: Error) => {
        clearTimeout(timer);
        finish({ errno: -1, stdout, stderr: stderr || String(err) });
      });
    } catch (error) {
      clearTimeout(timer);
      finish({ errno: -1, stdout, stderr: String(error) });
    }
  });
}

export function openUrl(url: string): Promise<ExecResult> {
  const safe = String(url || "").replace(/'/g, "");
  return exec(`am start -a android.intent.action.VIEW -d '${safe}' >/dev/null 2>&1`);
}

export function toast(message: string, tone: SnackTone = "info") {
  const kind: HapticKind = tone === "bad" ? "error" : tone === "ok" ? "success" : "light";
  haptic(kind);
  if (isKsuWebui()) {
    try {
      ksuToast(message);
      return;
    } catch {
      /* fall through to in-app snack */
    }
  }
  const bridge = getBridge();
  if (typeof bridge?.toast === "function") {
    try {
      bridge.toast(message);
      return;
    } catch {
      /* fall through to in-app snack */
    }
  }
  showSnack(message, tone);
}
