import Link from "next/link";
import { EVERY_GROUP } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";
import { requireUser } from "@/server/session";
import { DataTable, PageIntro } from "@/components/ui";

export const metadata = { title: "Filings" };

export default async function FilingsPage() {
  const user = await requireUser();
  const days = await prisma.dayMark.findMany({
    where: { userId: user.id, status: "filed" },
    orderBy: { markedOn: "desc" },
  });
  return (
    <div>
      <PageIntro
        kicker="Filings"
        title="What GROUP_GAP wrote."
        lede="A filing lists the groups marked no, or it says every group was marked. The clinician line is stored with both."
      />
      <DataTable headers={["Date", "Name", "Filed line"]}>
        {days.map((day) => (
          <tr key={day.id}>
            <td className="px-3 py-3">
              <Link className="font-semibold text-terra" href={`/days/${day.id}`}>
                {formatDay(day.markedOn)}
              </Link>
            </td>
            <td className="px-3 py-3">{day.label}</td>
            <td className="px-3 py-3">{day.gapList === EVERY_GROUP ? EVERY_GROUP : day.gapList}</td>
          </tr>
        ))}
      </DataTable>
      {days.length === 0 ? <p className="mt-4 text-sm text-muted">No filing yet. Queue GROUP_GAP on a saved day, then run the jobs.</p> : null}
    </div>
  );
}
