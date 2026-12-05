import Link from "next/link";
import { prisma } from "@/lib/db";
import { gapEnabled } from "@/lib/settings";
import { requireDesk } from "@/server/session";
import { cardClass } from "@/components/styles";

export const metadata = { title: "Admin" };

export default async function AdminHome() {
  const actor = await requireDesk();
  const [people, days, filed, pending, messages, gapOn] = await Promise.all([
    prisma.user.count(),
    prisma.dayMark.count(),
    prisma.dayMark.count({ where: { status: "filed" } }),
    prisma.job.count({ where: { status: "pending" } }),
    prisma.contactMessage.count(),
    gapEnabled(),
  ]);
  const stats = [
    ["People", String(people), "/admin/users"],
    ["Days", String(days), "/admin/days"],
    ["Filings", String(filed), "/admin/filings"],
    ["Due jobs", String(pending), "/admin/jobs"],
    ["Messages", String(messages), "/admin/messages"],
    ["gapEnabled", gapOn ? "on" : "off", "/admin/settings"],
  ];
  return (
    <div>
      <h1 className="font-display text-4xl">Clay table overview</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Signed in as {actor.name} ({actor.role}). Days are five yes-or-no marks. GROUP_GAP files the groups marked no.
        {actor.role === "STAFF" ? " Staff cannot delete users or edit roles." : ""}
      </p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map(([label, value, href]) => (
          <Link key={label} href={href} className={cardClass}>
            <p className="text-xs uppercase tracking-[0.16em] text-muted">{label}</p>
            <p className="mt-2 font-display text-3xl">{value}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
