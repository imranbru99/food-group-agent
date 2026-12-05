import { CLINICIAN_LINE, EVERY_GROUP, GROUPS } from "@/lib/constants";
import { cardClass } from "@/components/styles";

export function FilingBlock({ gapList, filing, status }: { gapList: string; filing: string; status: string }) {
  const filed = status === "filed" && gapList.length > 0;
  const names = filed && gapList !== EVERY_GROUP ? gapList.split(", ").filter((name) => (GROUPS as readonly string[]).includes(name)) : [];
  return (
    <section className={cardClass} aria-label="Filing">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-terra">GROUP_GAP</p>
      {filed && gapList === EVERY_GROUP ? <p className="mt-3 font-display text-2xl">{EVERY_GROUP}</p> : null}
      {filed && names.length > 0 ? (
        <div className="mt-3">
          <p className="font-semibold">Groups marked no</p>
          <ul className="mt-2 list-disc pl-5">
            {names.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {!filed ? <p className="mt-3 text-muted">GROUP_GAP has not filed this day yet. The marks are saved. Queue the job when you want the list written down.</p> : null}
      {status === "queued" ? <p className="mt-3 text-sm text-muted">This day is queued. Run due jobs from the admin desk, or run npm run jobs, and the filing replaces this note.</p> : null}
      {status === "open" && gapList ? <p className="mt-3 text-sm text-muted">The marks changed after the last filing. Queue GROUP_GAP again to file the current yes and no answers.</p> : null}
      <p className="mt-4 text-sm leading-relaxed">{CLINICIAN_LINE}</p>
      {filed ? (
        <pre className="mt-4 whitespace-pre-wrap rounded-2xl bg-paper p-3 text-sm text-ink">{filing}</pre>
      ) : null}
    </section>
  );
}
