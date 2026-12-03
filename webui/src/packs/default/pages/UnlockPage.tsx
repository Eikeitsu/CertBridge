import { useUnlockPageModel } from "@/features/unlock/hooks/useUnlockPageModel";
import { UnlockPanel } from "@/features/unlock/ui/UnlockPanel";

export function DefaultUnlockPage() {
  const { title, sub, hintHide } = useUnlockPageModel();

  return (
    <div className="pk-def-page">
      <header className="pk-def-pagehead">
        <h1>{title}</h1>
        <p>{sub}</p>
      </header>

      <UnlockPanel variant="section" large listRows={6} />

      <p className="pk-def-muted" style={{ marginTop: 12 }}>
        {hintHide}
      </p>
    </div>
  );
}
