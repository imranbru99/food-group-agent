import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatDay, yesNo } from "@/lib/format";
import { requireUser } from "@/server/session";
import { DataTable, Flash, PageIntro, one } from "@/components/ui";
import { btnPrimary } from "@/components/styles";

export const metadata = { title: "Days" };

export default async function DaysPage({ searchParams }: { searchParams: Promise<{ notice?: string; error?: string }> }) {
  const user = await requireUser();
  const params = await searchParams;
  const days = await prisma.dayMark.findMany({ where: { userId: user.id }, orderBy: { markedOn: "desc" } });
  return (
    <div>
      <PageIntro kicker="Days" title="Your plates." lede="Each date holds one set of five marks. Open a day to queue GROUP_GAP or to change an answer." />
      <Flash notice={one(params.notice)} error={one(params.error)} />
      <Link className={btnPrimary} href="/days/new">
        Mark a day
      </Link>
      <div className="mt-6">
        <DataTable headers={["Date", "Name", "Vegetable", "Fruit", "Grain", "Protein", "Dairy", "Status"]}>
          {days.map((day) => (
            <tr key={day.id}>
              <td className="px-3 py-3">
                <Link className="font-semibold text-terra" href={`/days/${day.id}`}>
                  {formatDay(day.markedOn)}
                </Link>
              </td>
              <td className="px-3 py-3">{day.label}</td>
              <td className="px-3 py-3">{yesNo(day.vegetable)}</td>
              <td className="px-3 py-3">{yesNo(day.fruit)}</td>
              <td className="px-3 py-3">{yesNo(day.grain)}</td>
              <td className="px-3 py-3">{yesNo(day.protein)}</td>
              <td className="px-3 py-3">{yesNo(day.dairy)}</td>
              <td className="px-3 py-3">{day.status}</td>
            </tr>
          ))}
        </DataTable>
        {days.length === 0 ? <p className="mt-4 text-sm text-muted">No days yet.</p> : null}
      </div>
    </div>
  );
}
