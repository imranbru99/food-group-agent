import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { STAFF_BLOCKED } from "@/lib/constants";
import { saveRole } from "@/server/admin-actions";
import { can, requireDesk } from "@/server/session";
import { Flash, PageIntro, TextArea, one } from "@/components/ui";
import { btnPrimary } from "@/components/styles";

export const metadata = { title: "Role" };

export default async function RolePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const actor = await requireDesk();
  if (!can(actor, "users.read") && !can(actor, "roles.write")) redirect("/forbidden");
  const { id } = await params;
  const query = await searchParams;
  const role = await prisma.role.findUnique({
    where: { id },
    include: { permissions: true },
  });
  if (!role) notFound();
  const permissions = await prisma.permission.findMany({ orderBy: { key: "asc" } });
  const held = new Set(role.permissions.map((row) => row.permissionId));
  const blocked = new Set<string>(STAFF_BLOCKED);
  return (
    <div className="max-w-3xl">
      <PageIntro
        kicker="Role"
        title={role.name}
        lede={
          actor.role === "ADMIN"
            ? "Saving replaces the permission set. An admin account still passes every check, so the desk cannot lock itself out."
            : "Staff can read this role. Only an admin can change it."
        }
      />
      <Flash notice={one(query.notice)} error={one(query.error)} />
      {actor.role === "ADMIN" ? (
        <form action={saveRole} className="grid gap-4">
          <input type="hidden" name="id" value={role.id} />
          <TextArea label="Description" name="description" defaultValue={role.description} rows={3} />
          <fieldset className="grid gap-2">
            <legend className="font-semibold">Permissions</legend>
            {permissions.map((permission) => {
              const locked = role.name !== "ADMIN" && blocked.has(permission.key);
              return (
                <label key={permission.id} className="rounded-2xl border border-line px-3 py-2 text-sm">
                  <input type="checkbox" name="permission" value={permission.id} defaultChecked={held.has(permission.id)} disabled={locked} />
                  <span className="ml-2 font-semibold">{permission.key}</span>
                  <span className="mt-1 block text-muted">{permission.description}</span>
                  {locked ? <span className="mt-1 block text-terra">Staff cannot hold this permission.</span> : null}
                </label>
              );
            })}
          </fieldset>
          <button className={btnPrimary} type="submit">
            Save role
          </button>
        </form>
      ) : (
        <ul className="space-y-2">
          {permissions.filter((permission) => held.has(permission.id)).map((permission) => (
            <li key={permission.id} className="rounded-2xl border border-line px-3 py-2 text-sm">
              <span className="font-semibold">{permission.key}</span>
              <span className="mt-1 block text-muted">{permission.description}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
