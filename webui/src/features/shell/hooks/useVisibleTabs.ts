import { useMemo } from "react";
import { useAppSelector } from "@/app/store/hooks";
import {
  selectModuleStatus,
  selectStatusBootstrapped,
} from "@/features/status/model/selectors";
import { useShowHideTab } from "@/features/settings/hooks/useShowHideTab";
import { useShowUnlockTab } from "@/features/settings/hooks/useShowUnlockTab";
import { isFlagOn } from "@/shared/lib/flag";
import { TabName } from "@/entities/module/enums";
import { TABS } from "@/shared/config/navigation";

/**
 * 底栏 Tab：可由更多页开关隐藏「隐藏」「增强」页。
 * 「隐藏」默认显示；「增强」默认隐藏，避免未就绪能力占坑。
 */
export function useVisibleTabs() {
  const status = useAppSelector(selectModuleStatus);
  const bootstrapped = useAppSelector(selectStatusBootstrapped);
  const { showHideTab } = useShowHideTab();
  const { showUnlockTab } = useShowUnlockTab();
  const hideSupported =
    isFlagOn(status.hide_supported) || isFlagOn(status.zn_hide_supported);

  const tabs = useMemo(() => {
    return TABS.filter((tab) => {
      if (tab.key === TabName.Hide && !showHideTab) return false;
      if (tab.key === TabName.Unlock && !showUnlockTab) return false;
      return true;
    });
  }, [showHideTab, showUnlockTab]);

  return {
    tabs,
    hideSupported,
    showHideTab,
    showUnlockTab,
    hideReady: bootstrapped,
  };
}
