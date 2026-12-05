import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";
import { gapEnabled, publicBrand } from "@/lib/settings";
import { requireUser } from "@/server/session";
import { FilingBlock } from "@/components/filing-block";
import { FivePlate } from "@/components/plate";
import { Flash, one } from "@/components/ui";
import { btnPrimary, cardClass } from "@/components/styles";

export const metadata = { title: "Desk" };

export default async function DeskPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const user = await requireUser();
  const params = await searchParams;
  const [days, unread, gapOn, brand] = await Promise.all([
    prisma.dayMark.findMany({ where: { userId: user.id }, orderBy: { markedOn: "desc" }, take: 4 }),
    prisma.notification.count({ where: { userId: user.id, read: false } }),
    gapEnabled(),
    publicBrand(),
  ]);
  const latest = days[0];
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-terra">{brand.tableName}</p>
      <h1 className="mt-2 font-display text-4xl">Hello, {user.name.split(" ")[0]}.</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Mark vegetable, fruit, grain, protein, and dairy for one date. gapEnabled is {gapOn ? "on" : "off"}. You have {unread} unread {unread === 1 ? "notice" : "notices"}.
      </p>
      <Flash notice={one(params.notice)} />
      <div className="mt-6 flex flex-wrap gap-3">
        <Link className={btnPrimary} href="/days/new">
          Mark a day
        </Link>
        <Link className="text-sm font-semibold text-terra" href="/api/days/export">
          Download my CSV
        </Link>
      </div>
      {latest ? (
        <section className="mt-8 grid items-start gap-4 lg:grid-cols-[220px_1fr]">
          <div className={`${cardClass} flex justify-center`}>
            <FivePlate
              marks={{
                vegetable: latest.vegetable,
                fruit: latest.fruit,
                grain: latest.grain,
                protein: latest.protein,
                dairy: latest.dairy,
              }}
              size={200}
            />
          </div>
          <div>
            <p className="text-sm text-muted">{formatDay(latest.markedOn)}</p>
            <h2 className="font-display text-3xl">{latest.label}</h2>
            <div className="mt-4">
              <FilingBlock gapList={latest.gapList} filing={latest.filing} status={latest.status} />
            </div>
          </div>
        </section>
      ) : (
        <p className="mt-8 text-muted">No day is saved yet. The first plate can be today or any date you still remember clearly.</p>
      )}
    </div>
  );
}
