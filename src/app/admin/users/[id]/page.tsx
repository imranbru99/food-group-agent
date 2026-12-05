import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { deleteUser } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";
import { UserForm } from "@/components/user-form";
import { Flash, PageIntro, one } from "@/components/ui";
import { btnDanger } from "@/components/styles";

export const metadata = { title: "Edit user" };

export default async function EditUserPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const actor = await requirePermission("users.read");
  const { id } = await params;
  const query = await searchParams;
  const [user, roles] = await Promise.all([
    prisma.user.findUnique({ where: { id }, include: { role: true } }),
    prisma.role.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!user) notFound();
  const canWrite = actor.role === "ADMIN" || actor.permissions.includes("users.write");
  return (
    <div className="max-w-xl">
      <PageIntro kicker={user.role.name} title={user.name} lede={user.email} />
      <Flash notice={one(query.notice)} error={one(query.error)} />
      {canWrite ? <UserForm user={user} roles={roles} actorIsAdmin={actor.role === "ADMIN"} /> : <p className="text-sm text-muted">You can read this account. Editing needs users.write.</p>}
      {actor.role === "ADMIN" ? (
        <form action={deleteUser} className="mt-8 rounded-2xl border border-line p-4">
          <p className="text-sm text-muted">Deleting a user removes their days. Staff cannot do this. You cannot delete yourself or the last admin.</p>
          <input type="hidden" name="id" value={user.id} />
          <label className="mt-3 flex items-center gap-2 text-sm">
            <input type="checkbox" name="confirm" value="yes" /> Confirm deletion
          </label>
          <button className={`${btnDanger} mt-3`} type="submit">
            Delete user
          </button>
        </form>
      ) : (
        <p className="mt-6 text-sm text-muted">Staff cannot delete users.</p>
      )}
    </div>
  );
}
