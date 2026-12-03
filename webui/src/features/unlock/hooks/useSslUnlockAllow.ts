import { useCallback } from "react";
import { useAppDispatch, useAppSelector } from "@/app/store/hooks";
import { selectModuleStatus } from "@/features/status/model/selectors";
import {
  mergeStatus,
  patchStatus,
  refreshStatus,
} from "@/features/status/model/statusSlice";
import { setSslUnlockAllow } from "@/shared/api/cli";
import { errorFromResult } from "@/shared/api/errors";
import { toast } from "@/shared/api/ksu";
import { isCliFailure } from "@/shared/lib/cliResult";
import { parseKv } from "@/shared/lib/parse";
import { isFlagOn } from "@/shared/lib/flag";
import { FLAG_OFF, FLAG_ON } from "@/shared/config/constants";
import { useAsyncLock } from "@/shared/hooks/useAsyncLock";
import { useTranslation } from "react-i18next";

const SILENT_REFRESH = { syncApps: false } as const;

export function useSslUnlockAllow() {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectModuleStatus);
  const { t } = useTranslation("webui");
  const { isPending, runExclusive } = useAsyncLock();
  const sslUnlockAllow = isFlagOn(status.ssl_unlock_allow);
  const sslUnlockSupported = isFlagOn(status.ssl_unlock_supported);
  const lsposedPresent = isFlagOn(status.ssl_unlock_lsposed);
  const appsCount = Number(status.ssl_unlock_apps_count || 0) || 0;

  const handleChange = useCallback(
    (checked: boolean) => {
      dispatch(patchStatus({ ssl_unlock_allow: checked ? FLAG_ON : FLAG_OFF }));
      void runExclusive(async () => {
        const result = await setSslUnlockAllow(checked ? FLAG_ON : FLAG_OFF);
        if (isCliFailure(result)) {
          toast(errorFromResult(result.stdout, result.stderr), "bad");
          void dispatch(refreshStatus(SILENT_REFRESH));
          return;
        }
        const kv = parseKv(result.stdout || "");
        dispatch(mergeStatus(kv));
        toast(checked ? t("unlock.toastOn") : t("unlock.toastOff"), "ok");
        void dispatch(refreshStatus(SILENT_REFRESH));
      });
    },
    [dispatch, runExclusive, t],
  );

  return {
    sslUnlockAllow,
    sslUnlockSupported,
    lsposedPresent,
    appsCount,
    summary: status.ssl_unlock_summary || "",
    lsposedLabel: status.ssl_unlock_lsposed_label || "",
    isPending,
    handleChange,
  };
}
