import { useTranslation } from "react-i18next";
import { Card, Button, Notice } from "@/shared/ui/primitives";
import { HideAllowRow } from "@/features/hide/ui/HideAllowRow";
import { LINKS } from "@/shared/config/brand";
import { openUrl } from "@/shared/api/ksu";
import { useSslUnlockAllow } from "../hooks/useSslUnlockAllow";
import { UnlockAppsEditor } from "./UnlockAppsEditor";

type UnlockPanelProps = {
  variant?: "card" | "section" | "ops" | "console";
  large?: boolean;
  listRows?: number;
};

/**
 * 抓包增强控制面：总开关 + 目标名单 + LSPosed 引导。
 * 进程内解钉由外部模块完成；本面板只维护 conf / 名单。
 */
export function UnlockPanel({ variant = "card", large, listRows = 5 }: UnlockPanelProps) {
  const { t } = useTranslation("webui");
  const unlock = useSslUnlockAllow();

  if (!unlock.sslUnlockSupported) return null;

  const switchRow = (
    <HideAllowRow
      checked={unlock.sslUnlockAllow}
      disabled={unlock.isPending}
      onChange={unlock.handleChange}
      title={t("unlock.allowTitle")}
      note={t("unlock.allowNote")}
      descOn={t("unlock.allowOn")}
      descOff={t("unlock.allowOff")}
      large={large}
    />
  );

  const statusLine = unlock.summary ? (
    variant === "ops" ? (
      <p className="pk-ops-muted">{unlock.summary}</p>
    ) : variant === "console" ? (
      <p>{unlock.summary}</p>
    ) : (
      <p className="bf-page-sub">{unlock.summary}</p>
    )
  ) : null;

  const lsposedLine = unlock.lsposedLabel ? (
    variant === "ops" ? (
      <div className={unlock.lsposedPresent ? "pk-ops-muted" : "pk-ops-alert"}>
        {unlock.lsposedLabel}
      </div>
    ) : variant === "section" ? (
      <div className={`pk-def-banner${unlock.lsposedPresent ? "" : " is-warn"}`}>
        <strong>{t("unlock.lsposedTitle")}</strong>
        <div>{unlock.lsposedLabel}</div>
      </div>
    ) : variant === "console" ? (
      <p>{unlock.lsposedLabel}</p>
    ) : (
      <Notice tone={unlock.lsposedPresent ? "default" : "alert"}>
        <strong>{t("unlock.lsposedTitle")}</strong>
        <div>{unlock.lsposedLabel}</div>
      </Notice>
    )
  ) : null;

  const runtimeTip =
    variant === "ops" ? (
      <div className="pk-ops-alert">{t("unlock.runtimeBody")}</div>
    ) : variant === "section" ? (
      <div className="pk-def-banner is-warn">
        <strong>{t("unlock.runtimeTitle")}</strong>
        <div>{t("unlock.runtimeBody")}</div>
      </div>
    ) : variant === "console" ? (
      <p>{t("unlock.runtimeBody")}</p>
    ) : (
      <Notice tone="alert">
        <strong>{t("unlock.runtimeTitle")}</strong>
        <div>{t("unlock.runtimeBody")}</div>
      </Notice>
    );

  const checklist = (
    <ol className="bf-page-sub" style={{ margin: "8px 0 0", paddingLeft: 18 }}>
      <li>{t("unlock.step1")}</li>
      <li>{t("unlock.step2")}</li>
      <li>{t("unlock.step3")}</li>
      <li>{t("unlock.step4")}</li>
    </ol>
  );

  const docsBtn = (
    <div className="bf-btn-row" style={{ marginTop: 10 }}>
      <Button type="button" onClick={() => void openUrl(LINKS.lsposedGuide)}>
        {t("unlock.openLsposedGuide")}
      </Button>
    </div>
  );

  const roles =
    variant === "ops" ? (
      <p className="pk-ops-muted">{t("unlock.rolesBody")}</p>
    ) : variant === "console" ? (
      <p>{t("unlock.rolesBody")}</p>
    ) : (
      <p className="bf-page-sub">{t("unlock.rolesBody")}</p>
    );

  const editor = (
    <UnlockAppsEditor
      rows={listRows}
      hint={unlock.sslUnlockAllow ? t("unlock.appsHint") : t("unlock.appsHintOff")}
      meta={t("unlock.appsMetaCount", { count: unlock.appsCount })}
    />
  );

  if (variant === "section") {
    return (
      <>
        <section className="pk-def-section">
          <h2 className="pk-def-section__title">{t("unlock.allowTitle")}</h2>
          {switchRow}
          {statusLine}
          {lsposedLine}
          {runtimeTip}
          {checklist}
          {docsBtn}
        </section>
        <section className="pk-def-section">
          <h2 className="pk-def-section__title">{t("unlock.rolesTitle")}</h2>
          {roles}
        </section>
        {editor}
      </>
    );
  }

  if (variant === "ops") {
    return (
      <>
        <section className="pk-ops-panel">
          <h2 className="pk-ops-panel__title">{t("unlock.allowTitle")}</h2>
          {switchRow}
          {statusLine}
          {lsposedLine}
          {runtimeTip}
          {checklist}
          {docsBtn}
        </section>
        <section className="pk-ops-panel">
          <h2 className="pk-ops-panel__title">{t("unlock.rolesTitle")}</h2>
          {roles}
        </section>
        {editor}
      </>
    );
  }

  if (variant === "console") {
    return (
      <>
        <section className="pk-con-block">
          <div className="pk-con-block__head">{t("unlock.allowTitle")}</div>
          {switchRow}
          {statusLine}
          {lsposedLine}
          {runtimeTip}
          {checklist}
          {docsBtn}
        </section>
        <section className="pk-con-block">
          <div className="pk-con-block__head">{t("unlock.rolesTitle")}</div>
          {roles}
        </section>
        {editor}
      </>
    );
  }

  return (
    <>
      <Card title={t("unlock.allowTitle")} meta={t("unlock.allowNote")}>
        {switchRow}
        {statusLine}
        {lsposedLine}
        {runtimeTip}
        {checklist}
        {docsBtn}
      </Card>
      <Card title={t("unlock.rolesTitle")}>{roles}</Card>
      {editor}
    </>
  );
}
