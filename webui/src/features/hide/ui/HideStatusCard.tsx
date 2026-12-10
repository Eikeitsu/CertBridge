import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useAppSelector } from "@/app/store/hooks";
import { selectModuleStatus } from "@/features/status/model/selectors";
import { isFlagOn } from "@/shared/lib/flag";
import { HIDE_PROVIDER_LABELS, TMPFS_STYLES } from "@/shared/config/mount";
import { parseEnum } from "@/shared/lib/enum";
import { MountMode, TmpfsStyle } from "@/entities/module/enums";
import { Card } from "@/shared/ui/primitives";
import { formatRootLabel } from "@/shared/lib/rootLabel";

type HideStatusCardProps = {
  variant?: "list" | "table";
  title?: string;
};

type Tone = "ok" | "warn" | "off" | "neutral";

type StatusItem = {
  id: string;
  label: string;
  value: string;
  tone: Tone;
};

type KvItem = {
  id: string;
  label: string;
  value: string;
  /** 长文案用上下结构，避免挤成一团 */
  layout?: "row" | "stack";
  tone?: Tone;
};

function toneClass(tone: Tone | undefined) {
  if (tone === "ok") return "is-ok";
  if (tone === "warn") return "is-warn";
  if (tone === "off") return "is-off";
  return "is-neutral";
}

export function HideStatusCard({ variant = "list", title }: HideStatusCardProps) {
  const { t } = useTranslation("webui");
  const status = useAppSelector(selectModuleStatus);
  const mountMode = parseEnum(MountMode, status.mount_mode, MountMode.Compatible);
  const tmpfsStyle = parseEnum(TmpfsStyle, status.tmpfs_style, TmpfsStyle.Dev);
  const hideProbing = isFlagOn(status.hide_probe_pending);
  const hideApplied = isFlagOn(status.hide_applied);
  const hideSusfs = isFlagOn(status.hide_susfs);
  const hideSusfsVersion = (status.hide_susfs_version || "").trim();
  const hideSusfsLkm = isFlagOn(status.hide_susfs_lkm);
  const hideKsud = isFlagOn(status.hide_ksud_umount);
  const hideNohello = isFlagOn(status.hide_nohello);
  const hideFolkpatch = isFlagOn(status.hide_folkpatch);
  const hideFolkpatchService = isFlagOn(status.hide_folkpatch_service);
  const hideKuFeat = isFlagOn(status.hide_kernel_umount_feature);
  const hideKuKnown = isFlagOn(status.hide_kernel_umount_feature_known);
  const znSupported = isFlagOn(status.zn_hide_supported);
  const znAllow = isFlagOn(status.zn_hide_allow);
  const forceBind = isFlagOn(status.force_bind_capture);
  const lateInject = isFlagOn(status.late_inject);
  const bootZygote =
    status.boot_bind_zygote === undefined || status.boot_bind_zygote === ""
      ? false
      : isFlagOn(status.boot_bind_zygote);
  const multiApex =
    status.boot_multi_apex === undefined || status.boot_multi_apex === ""
      ? false
      : isFlagOn(status.boot_multi_apex);
  const serviceProbe =
    status.service_probe === undefined || status.service_probe === ""
      ? false
      : isFlagOn(status.service_probe);
  const metaParts = [status.hide_summary, status.zn_hide_summary].filter(Boolean);
  const meta = metaParts.length ? metaParts.join(" · ") : t("hide.status.deviceProbe");
  const canRegister = hideSusfs || hideKsud || hideNohello || hideFolkpatch;
  const tryUmountLabel = hideProbing
    ? t("hide.status.probing")
    : hideApplied
      ? t("hide.status.registered")
      : canRegister
        ? t("hide.status.notRegistered")
        : t("hide.status.noProvider");
  const mountModeLabel =
    mountMode === MountMode.Magic
      ? t("hide.status.mountModeMagic")
      : t("hide.status.mountModeCompatible");
  const tmpfsStyleLabel = t(
    `hide.status.tmpfs${
      tmpfsStyle === TmpfsStyle.Dev
        ? "Dev"
        : tmpfsStyle === TmpfsStyle.Mnt
          ? "Mnt"
          : tmpfsStyle === TmpfsStyle.Short
            ? "Short"
            : "Legacy"
    }`,
  );

  const assistants = useMemo((): StatusItem[] => {
    const labelOf = (id: string) => {
      const key = HIDE_PROVIDER_LABELS[id];
      return key ? t(key) : id;
    };
    const seen = new Set<string>();
    const items: StatusItem[] = [];
    const push = (id: string, label: string, value: string, tone: Tone) => {
      if (seen.has(id)) return;
      seen.add(id);
      items.push({ id, label, value, tone });
    };

    // 细项优先（按助手类型给状态文案）；CSV / 底座补齐其余
    const statusOf = (id: string) => {
      switch (id) {
        case "susfs": {
          const base = hideSusfsLkm
            ? t("hide.status.susfsLkmReady")
            : t("hide.status.susfsReady");
          return hideSusfsVersion ? `${base} · ${hideSusfsVersion}` : base;
        }
        case "nohello":
          return t("hide.status.noHelloPointReady");
        case "folkpatch":
          return hideFolkpatchService
            ? t("hide.status.folkpatchUmountOn")
            : t("hide.status.folkpatchUmountOff");
        case "ksud":
          return t("hide.status.ksudReady");
        case "magisk_denylist":
        case "ksu_umount":
        case "apatch_exclude":
          return t("hide.status.rootBuiltin");
        case "rezygisk":
        case "neozygisk":
        case "zygisknext":
        case "shamiko":
        case "zygisk_assistant":
          return t("hide.status.moduleInstalled");
        default:
          return t("hide.status.available");
      }
    };

    if (hideSusfs) {
      push("susfs", labelOf("susfs"), statusOf("susfs"), "ok");
    }
    if (hideNohello) {
      push("nohello", labelOf("nohello"), statusOf("nohello"), "ok");
    }
    if (hideFolkpatch) {
      push(
        "folkpatch",
        labelOf("folkpatch"),
        statusOf("folkpatch"),
        hideFolkpatchService ? "ok" : "warn",
      );
    }
    if (hideKsud) {
      push("ksud", labelOf("ksud"), statusOf("ksud"), "ok");
    }
    if (hideKuFeat) {
      push(
        "kernel_umount",
        t("hide.status.kernelUmountLabel"),
        t("hide.status.kernelUmountOn"),
        "ok",
      );
    } else if (hideKsud && hideKuKnown) {
      // 确认有 kernel_umount feature 且为关（与管理器「内核级卸载」对应）
      push(
        "kernel_umount",
        t("hide.status.kernelUmountLabel"),
        t("hide.status.kernelUmountWarning"),
        "warn",
      );
    }

    const csv = (status.hide_assistants || "").trim();
    if (csv && csv !== "none") {
      for (const id of csv.split(",")) {
        const key = id.trim();
        if (!key || key === "none") continue;
        push(key, labelOf(key), statusOf(key), "ok");
      }
    }

    const loader = status.zygisk_loader || "";
    if (loader && loader !== "none") {
      const loaderOk = isFlagOn(status.zygisk_loader_ok);
      push(
        loader,
        status.zygisk_loader_label || labelOf(loader),
        t("hide.status.moduleInstalled"),
        loaderOk ? "ok" : "warn",
      );
    }

    // 只展示已有的；没有则空态一句，不列「未检测到」占位芯片
    return items;
  }, [
    status.hide_assistants,
    status.zygisk_loader,
    status.zygisk_loader_label,
    status.zygisk_loader_ok,
    hideSusfs,
    hideSusfsVersion,
    hideSusfsLkm,
    hideNohello,
    hideFolkpatch,
    hideFolkpatchService,
    hideKsud,
    hideKuFeat,
    hideKuKnown,
    t,
  ]);

  const pathList = (status.hide_try_umount_paths || "")
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);

  const mountItems: KvItem[] = [
    {
      id: "root",
      label: t("hide.status.root"),
      value: formatRootLabel(status.root, status.root_flavor),
    },
    { id: "mount", label: t("hide.status.mount"), value: mountModeLabel },
    {
      id: "stage",
      label: t("hide.status.stagePath"),
      value: status.stage_root || TMPFS_STYLES[tmpfsStyle].paths[0],
      layout: "stack",
    },
    { id: "style", label: t("hide.status.pathStyle"), value: tmpfsStyleLabel },
  ];

  const injectItems: KvItem[] = [
    {
      id: "force",
      label: t("hide.status.forceBind"),
      value: t(forceBind ? "hide.status.forceBindOn" : "hide.status.forceBindOff"),
      tone: forceBind ? "warn" : "ok",
    },
    {
      id: "late",
      label: t("hide.status.lateInject"),
      value: t(lateInject ? "hide.status.lateInjectOn" : "hide.status.lateInjectOff"),
      tone: lateInject ? "warn" : "ok",
    },
    {
      id: "zygote",
      label: t("hide.status.bootZygote"),
      value: t(bootZygote ? "hide.status.bootZygoteOn" : "hide.status.bootZygoteOff"),
      tone: bootZygote ? "ok" : "warn",
    },
    {
      id: "targets",
      label: t("hide.status.bootTargets"),
      value: t(multiApex ? "hide.status.bootTargetsOn" : "hide.status.bootTargetsOff"),
      tone: multiApex ? "ok" : "warn",
    },
    {
      id: "probe",
      label: t("hide.status.serviceProbe"),
      value: t(
        serviceProbe ? "hide.status.serviceProbeOn" : "hide.status.serviceProbeOff",
      ),
      tone: serviceProbe ? "ok" : "warn",
    },
  ];

  const registerItems: KvItem[] = [
    {
      id: "try",
      label: t("hide.status.tryUmount"),
      value: tryUmountLabel,
      tone: hideApplied ? "ok" : canRegister ? "warn" : "off",
    },
  ];
  if (pathList.length) {
    registerItems.push({
      id: "paths",
      label: t("hide.status.registeredPaths"),
      value: pathList.join("\n"),
      layout: "stack",
    });
  }

  const zygiskItems: KvItem[] = [];
  if (znSupported) {
    zygiskItems.push({
      id: "filter",
      label: t("hide.status.zygiskFilter"),
      value: t(znAllow ? "hide.status.enabled" : "hide.status.disabled"),
      tone: znAllow ? "ok" : "off",
    });
    if (isFlagOn(status.zn_hide_zn_module)) {
      zygiskItems.push({
        id: "zn",
        label: t("hide.status.znPath"),
        value: t("hide.status.declared"),
        tone: "ok",
      });
    }
  }

  const tableRows: { k: string; v: string }[] = [
    ...mountItems.map((i) => ({ k: i.label, v: i.value })),
    ...injectItems.map((i) => ({ k: i.label, v: i.value })),
    ...assistants.map((i) => ({ k: i.label, v: i.value })),
    ...registerItems.map((i) => ({ k: i.label, v: i.value })),
    ...zygiskItems.map((i) => ({ k: i.label, v: i.value })),
  ];

  if (variant === "table") {
    return (
      <Card title={title ?? t("hide.status.title")} meta={meta}>
        <table className="bf-table">
          <tbody>
            {tableRows.map((row) => (
              <tr key={`${row.k}:${row.v}`}>
                <td>{row.k}</td>
                <td style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                  {row.v}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    );
  }

  return (
    <Card title={title ?? t("hide.status.title")} meta={meta}>
      <div className="bf-hide-status">
        <section className="bf-hide-status__block">
          <div className="bf-hide-status__head">{t("hide.status.groups.mount")}</div>
          <div className="bf-hide-status__metrics">
            {mountItems.map((item) => (
              <div
                key={item.id}
                className={`bf-hide-status__metric${item.layout === "stack" ? " is-wide" : ""}`}
              >
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
        </section>

        <section className="bf-hide-status__block">
          <div className="bf-hide-status__head">{t("hide.status.groups.inject")}</div>
          <div className="bf-hide-status__stack">
            {injectItems.map((item) => (
              <div
                key={item.id}
                className={`bf-hide-status__row ${toneClass(item.tone)}`}
              >
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
        </section>

        <section className="bf-hide-status__block">
          <div className="bf-hide-status__head">{t("hide.status.groups.assistants")}</div>
          {assistants.length ? (
            <div className="bf-hide-status__assistants">
              {assistants.map((item) => (
                <div
                  key={item.id}
                  className={`bf-hide-status__chip ${toneClass(item.tone)}`}
                >
                  <span className="bf-hide-status__dot" aria-hidden />
                  <div>
                    <strong>{item.label}</strong>
                    <em>{item.value}</em>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="bf-hide-status__empty">
              {hideProbing
                ? t("hide.status.probingAssistants")
                : t("hide.status.emptyAssistants")}
            </p>
          )}
        </section>

        <section className="bf-hide-status__block">
          <div className="bf-hide-status__head">{t("hide.status.groups.register")}</div>
          <div className="bf-hide-status__stack">
            {registerItems.map((item) =>
              item.layout === "stack" ? (
                <div key={item.id} className="bf-hide-status__row is-stack">
                  <span>{item.label}</span>
                  <strong className="bf-hide-status__paths">{item.value}</strong>
                </div>
              ) : (
                <div
                  key={item.id}
                  className={`bf-hide-status__row ${toneClass(item.tone)}`}
                >
                  <span>{item.label}</span>
                  <strong>{item.value}</strong>
                </div>
              ),
            )}
          </div>
        </section>

        {zygiskItems.length ? (
          <section className="bf-hide-status__block">
            <div className="bf-hide-status__head">{t("hide.status.groups.zygisk")}</div>
            <div className="bf-hide-status__stack">
              {zygiskItems.map((item) => (
                <div
                  key={item.id}
                  className={`bf-hide-status__row ${toneClass(item.tone)}`}
                >
                  <span>{item.label}</span>
                  <strong>{item.value}</strong>
                </div>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </Card>
  );
}
