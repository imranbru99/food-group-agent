import Link from "next/link";
import { notFound } from "next/navigation";
import { GROUP_LABELS, GROUPS } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatDay, yesNo } from "@/lib/format";
import { gapEnabled } from "@/lib/settings";
import { deleteDay, queueGap } from "@/server/day-actions";
import { can, requireUser } from "@/server/session";
import { FilingBlock } from "@/components/filing-block";
import { FivePlate, PlateLegend } from "@/components/plate";
import { PrintButton } from "@/components/print-button";
import { Flash, one } from "@/components/ui";
import { btnDanger, btnPrimary, btnGhost, cardClass } from "@/components/styles";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const day = await prisma.dayMark.findUnique({ where: { id } });
  return { title: day?.label ?? "Day" };
}

export default async function DayPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const day = await prisma.dayMark.findUnique({ where: { id }, include: { user: true } });
  if (!day) notFound();
  if (day.userId !== user.id && !can(user, "days.read.all")) notFound();
  const gapOn = await gapEnabled();
  const canEdit = day.userId === user.id || can(user, "days.write.all");
  const marks = {
    vegetable: day.vegetable,
    fruit: day.fruit,
    grain: day.grain,
    protein: day.protein,
    dairy: day.dairy,
  };
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-terra">{formatDay(day.markedOn)}</p>
        <h1 className="mt-2 font-display text-4xl">{day.label}</h1>
        <p className="mt-2 text-sm text-muted">
          {day.user.name} · status {day.status}
          {gapOn ? "" : " · gapEnabled is off"}
        </p>
      </div>
      <Flash notice={one(query.notice)} error={one(query.error)} />
      <div className="grid items-start gap-6 lg:grid-cols-[240px_1fr]">
        <div className={`${cardClass} flex justify-center`}>
          <FivePlate marks={marks} size={210} />
        </div>
        <PlateLegend marks={marks} />
      </div>
      {day.aside ? <p className={`${cardClass} leading-relaxed`}>{day.aside}</p> : null}
      <FilingBlock gapList={day.gapList} filing={day.filing} status={day.status} />
      <ul className="grid gap-2 sm:grid-cols-5">
        {GROUPS.map((name) => (
          <li key={name} className="rounded-2xl border border-line bg-elev px-3 py-2 text-sm">
            <span className="block text-muted">{GROUP_LABELS[name]}</span>
            <span className="font-semibold">{yesNo(day[name])}</span>
          </li>
        ))}
      </ul>
      <div className="no-print flex flex-wrap gap-3">
        {canEdit ? (
          <form action={queueGap}>
            <input type="hidden" name="id" value={day.id} />
            <input type="hidden" name="returnTo" value={`/days/${day.id}`} />
            <button className={btnPrimary} type="submit">
              Queue GROUP_GAP
            </button>
          </form>
        ) : null}
        {canEdit ? (
          <Link className={btnGhost} href={`/days/${day.id}/edit`}>
            Edit marks
          </Link>
        ) : null}
        <PrintButton />
        <Link className={btnGhost} href="/api/days/export">
          CSV
        </Link>
      </div>
      {canEdit ? (
        <form action={deleteDay} className="no-print rounded-2xl border border-line p-4">
          <input type="hidden" name="id" value={day.id} />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="confirm" value="yes" /> Confirm removal of this day
          </label>
          <button className={`${btnDanger} mt-3`} type="submit">
            Delete day
          </button>
        </form>
      ) : null}
    </div>
  );
}
