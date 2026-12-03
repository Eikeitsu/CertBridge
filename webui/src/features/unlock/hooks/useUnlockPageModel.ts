import { usePackChrome } from "@/features/theme/hooks/usePackChrome";
import { useTranslation } from "react-i18next";

/** 三套 pack「增强」页共用文案（解钉引擎尚未接入，先占位） */
export function useUnlockPageModel() {
  const { t } = useTranslation("webui");
  const chrome = usePackChrome();
  return {
    chrome,
    title: chrome.unlock.title,
    sub: chrome.unlock.sub,
    rolesTitle: t("unlock.rolesTitle"),
    rolesBody: t("unlock.rolesBody"),
    nextTitle: t("unlock.nextTitle"),
    nextBody: t("unlock.nextBody"),
    hintHide: t("unlock.hintHide"),
  };
}
