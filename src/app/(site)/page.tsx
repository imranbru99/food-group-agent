import Link from "next/link";
import { CLINICIAN_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { publicBrand } from "@/lib/settings";
import { WorkedExamples } from "@/components/examples";
import { FivePlate } from "@/components/plate";
import { btnGhost, btnPrimary, cardClass } from "@/components/styles";

export default async function HomePage() {
  const [brand, posts, quotes] = await Promise.all([
    publicBrand(),
    prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" }, take: 3 }),
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } }),
  ]);

  return (
    <div className="space-y-16">
      <section className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-terra">{brand.tableName}</p>
          <h1 className="mt-3 font-display text-5xl leading-tight sm:text-6xl">Five segments. Yes or no.</h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
            {brand.companyName} is a food log for one day. Mark vegetable, fruit, grain, protein, and dairy. A yes fills that segment. A no leaves it empty. GROUP_GAP lists the groups you marked no, by those names.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link className={btnPrimary} href="/register">
              Open a household desk
            </Link>
            <Link className={btnGhost} href="/gaps">
              See how a gap is filed
            </Link>
          </div>
        </div>
        <div className={`${cardClass} flex flex-col items-center`}>
          <FivePlate size={280} />
          <p className="mt-4 text-center text-sm text-muted">Equal segments. The drawing does not weigh food.</p>
        </div>
      </section>

      <section>
        <h2 className="font-display text-3xl">Two plates, one rule</h2>
        <p className="mt-3 max-w-2xl text-muted">
          A day missing fruit and dairy lists those names. A day with every group marked yes files one sentence. Both keep the same closing line.
        </p>
        <div className="mt-6">
          <WorkedExamples />
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          ["Mark the day", "After the meal, answer five questions. Yes if that group was part of the day. No if it was not."],
          ["Leave the empty wedge", "An empty segment is still a mark. It is not a score and it is not advice."],
          ["File the gap", "GROUP_GAP writes the names marked no. If none are no, it writes: Every group was marked."],
        ].map(([title, body]) => (
          <article key={title} className={cardClass}>
            <h3 className="font-display text-2xl">{title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted">{body}</p>
          </article>
        ))}
      </section>

      <section>
        <h2 className="font-display text-3xl">From the clay table</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {quotes.map((quote) => (
            <blockquote key={quote.id} className={cardClass}>
              <p className="leading-relaxed">&ldquo;{quote.quote}&rdquo;</p>
              <footer className="mt-4 text-sm text-muted">
                {quote.name}, {quote.role}
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      <section>
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-3xl">Journal</h2>
          <Link className="text-sm font-semibold text-terra" href="/journal">
            All essays
          </Link>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {posts.map((post) => (
            <article key={post.id} className={cardClass}>
              <h3 className="font-display text-2xl">
                <Link href={`/journal/${post.slug}`}>{post.title}</Link>
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">{post.excerpt}</p>
            </article>
          ))}
        </div>
      </section>

      <aside className="rounded-3xl bg-sage px-6 py-6 text-on-sage">
        <p className="font-display text-2xl">{CLINICIAN_LINE}</p>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed">
          {brand.companyName} stores marks and filings. It does not interpret them. Read the{" "}
          <Link className="underline" href="/disclaimer">
            disclaimer
          </Link>{" "}
          before you rely on a page.
        </p>
      </aside>
    </div>
  );
}
