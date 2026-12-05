import { PageIntro } from "@/components/ui";
import { cardClass } from "@/components/styles";
import { publicBrand } from "@/lib/settings";

export const metadata = { title: "About" };

export default async function AboutPage() {
  const brand = await publicBrand();
  return (
    <div>
      <PageIntro
        kicker="About"
        title="A clay table for one honest day."
        lede={`${brand.companyName} began as a paper plate divided into five with a clay pencil. The software keeps that drawing. People mark what was already on the table. The desk files the empty segments by name.`}
      />
      <div className="grid gap-4 md:grid-cols-3">
        <article className={cardClass}>
          <h2 className="font-display text-2xl">Ada keeps the switch</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            The admin account owns settings, including gapEnabled, and is the only role that can delete a user or rewrite role permissions.
          </p>
        </article>
        <article className={cardClass}>
          <h2 className="font-display text-2xl">Leo reads the filings</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Staff can see every day on the table, correct a mark, and run GROUP_GAP. Staff cannot delete users and cannot edit roles. The server action rejects both, even if a form is posted by hand.
          </p>
        </article>
        <article className={cardClass}>
          <h2 className="font-display text-2xl">Nia marks her plate</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            A household account marks its own days, downloads its own CSV, and reads its own notices. Other people&apos;s plates stay off that desk.
          </p>
        </article>
      </div>
      <section className={`${cardClass} mt-6`}>
        <h2 className="font-display text-2xl">What this desk will not do</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-muted">
          <li>It will not turn a no into a meal plan.</li>
          <li>It will not rank days or build a streak.</li>
          <li>It will not take a card, send mail, or accept an uploaded file.</li>
          <li>It will not call a model to rewrite your marks.</li>
        </ul>
        <p className="mt-4 text-sm text-muted">
          Questions about the desk itself go to {brand.supportEmail}. The product is published by Imran Ahmed.
        </p>
      </section>
    </div>
  );
}
