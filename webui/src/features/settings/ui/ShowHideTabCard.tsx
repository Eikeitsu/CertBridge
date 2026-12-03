import { useTranslation } from "react-i18next";
import { Card, Row, Switch } from "@/shared/ui/primitives";
import { useShowHideTab } from "../hooks/useShowHideTab";
import { useShowUnlockTab } from "../hooks/useShowUnlockTab";

type ShowHideTabCardProps = {
  title?: string;
  meta?: string;
  rowTitle?: string;
  rowDesc?: string;
  unlockRowTitle?: string;
  unlockRowDesc?: string;
  surface?: "card" | "plain";
};

export function ShowHideTabCard({
  title,
  meta,
  rowTitle,
  rowDesc,
  unlockRowTitle,
  unlockRowDesc,
  surface = "card",
}: ShowHideTabCardProps) {
  const { t } = useTranslation("webui");
  const { showHideTab, setShowHideTab } = useShowHideTab();
  const { showUnlockTab, setShowUnlockTab } = useShowUnlockTab();

  return (
    <Card
      title={title ?? t("more.navTitle")}
      meta={meta ?? t("more.navMeta")}
      surface={surface}
    >
      <Row
        title={rowTitle ?? t("more.showHideTitle")}
        desc={rowDesc ?? t("more.showHideDesc")}
        extra={<Switch checked={showHideTab} onChange={setShowHideTab} />}
      />
      <Row
        title={unlockRowTitle ?? t("more.showUnlockTitle")}
        desc={unlockRowDesc ?? t("more.showUnlockDesc")}
        extra={<Switch checked={showUnlockTab} onChange={setShowUnlockTab} />}
      />
    </Card>
  );
}
