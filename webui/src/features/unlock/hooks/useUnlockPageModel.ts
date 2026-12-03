import { usePackChrome } from "@/features/theme/hooks/usePackChrome";
import { useTranslation } from "react-i18next";

/** 三套 pack「增强」页共用文案 */
export function useUnlockPageModel() {
  const { t } = useTranslation("webui");
  const chrome = usePackChrome();
  return {
    chrome,
    title: chrome.unlock.title,
    sub: chrome.unlock.sub,
    hintHide: t("unlock.hintHide"),
  };
}
