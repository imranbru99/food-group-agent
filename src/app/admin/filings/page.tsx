import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";
import { requirePermission } from "@/server/session";
import { DataTable, PageIntro } from "@/components/ui";

export const metadata = { title: "Filings" };

export default async function AdminFilingsPage() {
  await requirePermission("days.read.all");
  const days = await prisma.dayMark.findMany({
    where: { status: "filed" },
    include: { user: true },
    orderBy: { markedOn: "desc" },
  });
  return (
    <div>
      <PageIntro kicker="Filings" title="Filed gaps." lede="Each row is a day GROUP_GAP has already written. The filed line is either the groups marked no or the sentence for a full plate." />
      <DataTable headers={["Date", "Person", "Name", "Filed line"]}>
        {days.map((day) => (
          <tr key={day.id}>
            <td className="px-3 py-3">
              <Link className="font-semibold text-terra" href={`/admin/days/${day.id}`}>
                {formatDay(day.markedOn)}
              </Link>
            </td>
            <td className="px-3 py-3">{day.user.name}</td>
            <td className="px-3 py-3">{day.label}</td>
            <td className="px-3 py-3">{day.gapList}</td>
          </tr>
        ))}
      </DataTable>
      {days.length === 0 ? <p className="mt-4 text-sm text-muted">Nothing is filed yet.</p> : null}
    </div>
  );
}
