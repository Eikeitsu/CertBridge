import { useUnlockPageModel } from "@/features/unlock/hooks/useUnlockPageModel";
import { UnlockPanel } from "@/features/unlock/ui/UnlockPanel";

export function ConsoleUnlockPage() {
  const { title, sub, hintHide } = useUnlockPageModel();

  return (
    <div className="pk-con-page">
      <header className="pk-con-pagehead">
        <h1>{title}</h1>
        <p>{sub}</p>
      </header>
      <UnlockPanel variant="console" listRows={5} />
      <p style={{ marginTop: 12 }}>{hintHide}</p>
    </div>
  );
}
