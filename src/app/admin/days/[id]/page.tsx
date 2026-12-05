import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatDay, yesNo } from "@/lib/format";
import { GROUPS, GROUP_LABELS } from "@/lib/constants";
import { queueGap } from "@/server/day-actions";
import { requirePermission } from "@/server/session";
import { FilingBlock } from "@/components/filing-block";
import { FivePlate } from "@/components/plate";
import { Flash, one } from "@/components/ui";
import { btnGhost, btnPrimary, cardClass } from "@/components/styles";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const day = await prisma.dayMark.findUnique({ where: { id } });
  return { title: day?.label ?? "Day" };
}

export default async function AdminDayPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  await requirePermission("days.read.all");
  const { id } = await params;
  const query = await searchParams;
  const day = await prisma.dayMark.findUnique({ where: { id }, include: { user: true } });
  if (!day) notFound();
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-terra">{formatDay(day.markedOn)}</p>
        <h1 className="mt-2 font-display text-4xl">{day.label}</h1>
        <p className="mt-2 text-sm text-muted">
          {day.user.name} · {day.user.email} · {day.status}
        </p>
      </div>
      <Flash notice={one(query.notice)} error={one(query.error)} />
      <div className="flex flex-wrap items-start gap-6">
        <div className={cardClass}>
          <FivePlate
            marks={{
              vegetable: day.vegetable,
              fruit: day.fruit,
              grain: day.grain,
              protein: day.protein,
              dairy: day.dairy,
            }}
            size={200}
          />
        </div>
        <ul className="grid gap-2 sm:grid-cols-2">
          {GROUPS.map((name) => (
            <li key={name} className="rounded-2xl border border-line px-3 py-2 text-sm">
              {GROUP_LABELS[name]}: <strong>{yesNo(day[name])}</strong>
            </li>
          ))}
        </ul>
      </div>
      {day.aside ? <p className="leading-relaxed text-muted">{day.aside}</p> : null}
      <FilingBlock gapList={day.gapList} filing={day.filing} status={day.status} />
      <div className="flex flex-wrap gap-3">
        <form action={queueGap}>
          <input type="hidden" name="id" value={day.id} />
          <input type="hidden" name="returnTo" value={`/admin/days/${day.id}`} />
          <button className={btnPrimary} type="submit">
            Queue GROUP_GAP
          </button>
        </form>
        <Link className={btnGhost} href={`/days/${day.id}/edit`}>
          Edit marks
        </Link>
        <Link className={btnGhost} href="/api/days/export">
          CSV
        </Link>
      </div>
    </div>
  );
}
