import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatDay, yesNo } from "@/lib/format";
import { requirePermission } from "@/server/session";
import { DataTable, Flash, PageIntro, one } from "@/components/ui";
import { btnPrimary } from "@/components/styles";

export const metadata = { title: "All days" };

export default async function AdminDaysPage({ searchParams }: { searchParams: Promise<{ notice?: string; error?: string }> }) {
  await requirePermission("days.read.all");
  const params = await searchParams;
  const days = await prisma.dayMark.findMany({ include: { user: true }, orderBy: { markedOn: "desc" } });
  return (
    <div>
      <PageIntro kicker="Days" title="Every plate on the table." lede="Open a day to read the filing or queue GROUP_GAP. Household accounts only see their own rows." />
      <Flash notice={one(params.notice)} error={one(params.error)} />
      <Link className={btnPrimary} href="/admin/days/new">
        Mark a day for someone
      </Link>
      <div className="mt-6">
        <DataTable headers={["Date", "Name", "Person", "Fruit", "Dairy", "Status", "Filed line"]}>
          {days.map((day) => (
            <tr key={day.id}>
              <td className="px-3 py-3">
                <Link className="font-semibold text-terra" href={`/admin/days/${day.id}`}>
                  {formatDay(day.markedOn)}
                </Link>
              </td>
              <td className="px-3 py-3">{day.label}</td>
              <td className="px-3 py-3">{day.user.name}</td>
              <td className="px-3 py-3">{yesNo(day.fruit)}</td>
              <td className="px-3 py-3">{yesNo(day.dairy)}</td>
              <td className="px-3 py-3">{day.status}</td>
              <td className="px-3 py-3">{day.gapList || "—"}</td>
            </tr>
          ))}
        </DataTable>
      </div>
    </div>
  );
}
