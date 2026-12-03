import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Card, Button } from "@/shared/ui/primitives";
import { AppPicker } from "@/features/app-picker/AppPicker";
import { listTextFromPackages, packagesFromListText } from "@/shared/api/apps";
import { getSslUnlockApps, setSslUnlockApps } from "@/shared/api/cli";
import { errorFromResult } from "@/shared/api/errors";
import { toast } from "@/shared/api/ksu";
import { isCliFailure } from "@/shared/lib/cliResult";
import { useAsyncLock } from "@/shared/hooks/useAsyncLock";
import { useAppDispatch } from "@/app/store/hooks";
import { mergeStatus, refreshStatus } from "@/features/status/model/statusSlice";
import { parseKv } from "@/shared/lib/parse";

type UnlockAppsEditorProps = {
  title?: string;
  meta?: string;
  hint?: string;
  saveLabel?: string;
  rows?: number;
};

const SILENT_REFRESH = { syncApps: false } as const;

export function UnlockAppsEditor({
  title,
  meta,
  hint,
  saveLabel,
  rows = 5,
}: UnlockAppsEditorProps) {
  const { t } = useTranslation("webui");
  const dispatch = useAppDispatch();
  const [text, setText] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);
  const { isPending, runExclusive } = useAsyncLock();

  const selectedPkgs = useMemo(() => packagesFromListText(text), [text]);
  const canEdit = loaded && !loadError && !isPending;

  useEffect(() => {
    let cancelled = false;
    setLoaded(false);
    setLoadError(null);
    void getSslUnlockApps()
      .then((result) => {
        if (cancelled) return;
        if (!result.ok) {
          setLoadError(result.error || t("unlock.appsLoadFailed"));
          setLoaded(false);
          return;
        }
        setText(result.text);
        setLoaded(true);
      })
      .catch(() => {
        if (cancelled) return;
        setLoadError(t("unlock.appsLoadFailed"));
        setLoaded(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadToken, t]);

  const handleSave = useCallback(() => {
    if (!canEdit) return;
    void runExclusive(async () => {
      const result = await setSslUnlockApps(text);
      if (isCliFailure(result)) {
        toast(errorFromResult(result.stdout, result.stderr), "bad");
        return;
      }
      const kv = parseKv(result.stdout || "");
      dispatch(mergeStatus(kv));
      toast(t("unlock.appsSaved"), "ok");
      void dispatch(refreshStatus(SILENT_REFRESH));
    });
  }, [canEdit, runExclusive, text, t, dispatch]);

  const handlePickerConfirm = useCallback((pkgs: string[]) => {
    setText((prev) => listTextFromPackages(pkgs, prev));
  }, []);

  return (
    <Card title={title ?? t("unlock.appsTitle")} meta={meta ?? t("unlock.appsMeta")}>
      {hint ? (
        <p className="bf-page-sub" style={{ marginBottom: 10 }}>
          {hint}
        </p>
      ) : null}
      {loadError ? (
        <div className="bf-page-sub" style={{ marginBottom: 10 }}>
          <p>{loadError}</p>
          <div className="bf-btn-row" style={{ marginTop: 8 }}>
            <Button type="button" onClick={() => setReloadToken((n) => n + 1)}>
              {t("unlock.appsRetry")}
            </Button>
          </div>
        </div>
      ) : null}
      <textarea
        className="bf-textarea"
        rows={rows}
        value={text}
        disabled={!canEdit}
        onChange={(e) => setText(e.target.value)}
        spellCheck={false}
      />
      <div className="bf-btn-row" style={{ marginTop: 12 }}>
        <Button type="button" disabled={!canEdit} onClick={() => setPickerOpen(true)}>
          {t("unlock.appPicker.open")}
        </Button>
        <Button type="button" variant="primary" disabled={!canEdit} onClick={handleSave}>
          {saveLabel ?? t("unlock.appsSave")}
        </Button>
      </div>
      <AppPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        value={selectedPkgs}
        onConfirm={handlePickerConfirm}
        title={t("unlock.appPicker.title")}
      />
    </Card>
  );
}
