import { useUnlockPageModel } from "@/features/unlock/hooks/useUnlockPageModel";

export function DefaultUnlockPage() {
  const { title, sub, rolesTitle, rolesBody, nextTitle, nextBody, hintHide } =
    useUnlockPageModel();

  return (
    <div className="pk-def-page">
      <header className="pk-def-pagehead">
        <h1>{title}</h1>
        <p>{sub}</p>
      </header>

      <section className="pk-def-section">
        <h2 className="pk-def-section__title">{rolesTitle}</h2>
        <p className="pk-def-muted">{rolesBody}</p>
      </section>

      <section className="pk-def-section">
        <h2 className="pk-def-section__title">{nextTitle}</h2>
        <p className="pk-def-muted">{nextBody}</p>
        <p className="pk-def-muted">{hintHide}</p>
      </section>
    </div>
  );
}
