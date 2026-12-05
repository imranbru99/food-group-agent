import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { can, requireDesk } from "@/server/session";
import { DataTable, PageIntro } from "@/components/ui";

export const metadata = { title: "Roles" };

export default async function RolesPage() {
  const actor = await requireDesk();
  if (!can(actor, "users.read") && !can(actor, "roles.write")) redirect("/forbidden");
  const roles = await prisma.role.findMany({ include: { permissions: true }, orderBy: { name: "asc" } });
  return (
    <div>
      <PageIntro
        kicker="Roles"
        title="ADMIN, STAFF, and USER."
        lede="An admin can change the permission set. Staff can read this list and cannot save it. users.delete and roles.write cannot be placed on STAFF."
      />
      <DataTable headers={["Role", "Permissions", ""]}>
        {roles.map((role) => (
          <tr key={role.id}>
            <td className="px-3 py-3 font-semibold">{role.name}</td>
            <td className="px-3 py-3">{role.permissions.length}</td>
            <td className="px-3 py-3">
              <Link className="font-semibold text-terra" href={`/admin/roles/${role.id}`}>
                {actor.role === "ADMIN" ? "Edit" : "View"}
              </Link>
            </td>
          </tr>
        ))}
      </DataTable>
    </div>
  );
}
