import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";
import { DataTable, PageIntro } from "@/components/ui";

export const metadata = { title: "Audit" };

export default async function AuditPage() {
  await requirePermission("audit.read");
  const rows = await prisma.auditLog.findMany({ include: { actor: true }, orderBy: { createdAt: "desc" }, take: 100 });
  return (
    <div>
      <PageIntro kicker="Audit" title="What changed on the desk." lede="Sign-ins, day saves, filings, role edits, and deletions land here." />
      <DataTable headers={["When", "Actor", "Action", "Detail"]}>
        {rows.map((row) => (
          <tr key={row.id}>
            <td className="px-3 py-3">{formatWhen(row.createdAt)}</td>
            <td className="px-3 py-3">{row.actor?.email ?? "system"}</td>
            <td className="px-3 py-3">{row.action}</td>
            <td className="px-3 py-3">{row.detail}</td>
          </tr>
        ))}
      </DataTable>
    </div>
  );
}
