import { useUnlockPageModel } from "@/features/unlock/hooks/useUnlockPageModel";
import { UnlockPanel } from "@/features/unlock/ui/UnlockPanel";

export function OpsUnlockPage() {
  const { title, sub, hintHide } = useUnlockPageModel();

  return (
    <div className="pk-ops-page">
      <header className="pk-ops-pagehead">
        <h1>{title}</h1>
        <p>{sub}</p>
      </header>
      <UnlockPanel variant="ops" listRows={5} />
      <p className="pk-ops-muted" style={{ marginTop: 12 }}>
        {hintHide}
      </p>
    </div>
  );
}
