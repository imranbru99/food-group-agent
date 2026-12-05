import { CLINICIAN_LINE, EVERY_GROUP } from "@/lib/constants";
import { PageIntro } from "@/components/ui";
import { WorkedExamples } from "@/components/examples";
import { cardClass } from "@/components/styles";

export const metadata = { title: "How a gap is filed" };

export default function GapsPage() {
  return (
    <div>
      <PageIntro
        kicker="GROUP_GAP"
        title="The job lists what you marked no."
        lede="Save the five answers, then queue GROUP_GAP. The job reads that day only. It writes the groups whose answer is no, in plate order, using the exact names. If every answer is yes, it files one sentence."
      />
      <WorkedExamples />
      <section className="mt-10 grid gap-4 md:grid-cols-3">
        <article className={cardClass}>
          <h2 className="font-display text-2xl">Names, in order</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Vegetable, fruit, grain, protein, dairy. A day with fruit and dairy unmarked files <strong>fruit, dairy</strong>. Groups marked yes are left off that list.
          </p>
        </article>
        <article className={cardClass}>
          <h2 className="font-display text-2xl">A full plate</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            When none of the five are no, the filing is exactly: {EVERY_GROUP}
          </p>
        </article>
        <article className={cardClass}>
          <h2 className="font-display text-2xl">The closing line</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">{CLINICIAN_LINE}</p>
        </article>
      </section>
      <section className={`${cardClass} mt-6`}>
        <h2 className="font-display text-2xl">gapEnabled</h2>
        <p className="mt-3 leading-relaxed text-muted">
          The desk keeps a flag named gapEnabled. While it is on, GROUP_GAP can be queued and run. While it is off, the queue refuses new filings and a due job fails with a clear note. Days already filed stay on the page. You can run the queue from Admin → Jobs, or with npm run jobs on the machine that holds the database. There is no outside worker and no mail is sent when a filing lands. A notice appears inside the desk if the person asked to be told.
        </p>
      </section>
    </div>
  );
}
