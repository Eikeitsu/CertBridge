import { useUnlockPageModel } from "@/features/unlock/hooks/useUnlockPageModel";

export function ConsoleUnlockPage() {
  const { title, sub, rolesTitle, rolesBody, nextTitle, nextBody, hintHide } =
    useUnlockPageModel();

  return (
    <div className="pk-con-page">
      <header className="pk-con-pagehead">
        <h1>{title}</h1>
        <p>{sub}</p>
      </header>
      <section className="pk-con-block">
        <h2>{rolesTitle}</h2>
        <p>{rolesBody}</p>
      </section>
      <section className="pk-con-block">
        <h2>{nextTitle}</h2>
        <p>{nextBody}</p>
        <p>{hintHide}</p>
      </section>
    </div>
  );
}
