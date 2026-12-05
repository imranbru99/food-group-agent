import Link from "next/link";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";
import { DataTable, Flash, PageIntro, one } from "@/components/ui";
import { btnPrimary } from "@/components/styles";

export const metadata = { title: "Users" };

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ notice?: string; error?: string }> }) {
  const actor = await requirePermission("users.read");
  const params = await searchParams;
  const users = await prisma.user.findMany({ include: { role: true }, orderBy: { name: "asc" } });
  return (
    <div>
      <PageIntro kicker="Users" title="Accounts on the desk." lede="Staff can update a profile. Staff cannot delete a user and cannot change a role. Those actions stay with an admin." />
      <Flash notice={one(params.notice)} error={one(params.error)} />
      {actor.role === "ADMIN" || actor.permissions.includes("users.write") ? (
        <Link className={btnPrimary} href="/admin/users/new">
          New account
        </Link>
      ) : null}
      <div className="mt-6">
        <DataTable headers={["Name", "Email", "Role", "Active"]}>
          {users.map((user) => (
            <tr key={user.id}>
              <td className="px-3 py-3">
                <Link className="font-semibold text-terra" href={`/admin/users/${user.id}`}>
                  {user.name}
                </Link>
              </td>
              <td className="px-3 py-3">{user.email}</td>
              <td className="px-3 py-3">{user.role.name}</td>
              <td className="px-3 py-3">{user.active ? "yes" : "no"}</td>
            </tr>
          ))}
        </DataTable>
      </div>
    </div>
  );
}
