import { useUnlockPageModel } from "@/features/unlock/hooks/useUnlockPageModel";

export function OpsUnlockPage() {
  const { title, sub, rolesTitle, rolesBody, nextTitle, nextBody, hintHide } =
    useUnlockPageModel();

  return (
    <div className="pk-ops-page">
      <header className="pk-ops-pagehead">
        <h1>{title}</h1>
        <p>{sub}</p>
      </header>
      <section className="pk-ops-section">
        <h2>{rolesTitle}</h2>
        <p className="pk-ops-muted">{rolesBody}</p>
      </section>
      <section className="pk-ops-section">
        <h2>{nextTitle}</h2>
        <p className="pk-ops-muted">{nextBody}</p>
        <p className="pk-ops-muted">{hintHide}</p>
      </section>
    </div>
  );
}
