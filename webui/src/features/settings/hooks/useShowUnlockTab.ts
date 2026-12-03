import { useCallback, useSyncExternalStore } from "react";
import { FLAG_OFF, FLAG_ON } from "@/shared/config/constants";
import { STORAGE_KEYS } from "@/shared/config/paths";
import { readStorage, writeStorage } from "@/shared/lib/storage";

const LISTENERS = new Set<() => void>();

function emit() {
  for (const listener of LISTENERS) listener();
}

function readShowUnlockTab(): boolean {
  const raw = readStorage(STORAGE_KEYS.showUnlockTab);
  // 默认隐藏；仅显式开启时显示（与「隐藏」页相反）
  return raw === FLAG_ON;
}

export function getShowUnlockTab() {
  return readShowUnlockTab();
}

export function setShowUnlockTab(next: boolean) {
  writeStorage(STORAGE_KEYS.showUnlockTab, next ? FLAG_ON : FLAG_OFF);
  emit();
}

export function subscribeShowUnlockTab(listener: () => void) {
  LISTENERS.add(listener);
  return () => LISTENERS.delete(listener);
}

/** 更多页开关：是否在底栏显示「增强」Tab */
export function useShowUnlockTab() {
  const show = useSyncExternalStore(
    subscribeShowUnlockTab,
    getShowUnlockTab,
    () => false,
  );
  const setShow = useCallback((next: boolean) => {
    setShowUnlockTab(next);
  }, []);
  return { showUnlockTab: show, setShowUnlockTab: setShow };
}
