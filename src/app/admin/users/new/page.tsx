import { prisma } from "@/lib/db";
import { UserForm } from "@/components/user-form";
import { Flash, PageIntro, one } from "@/components/ui";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New user" };

export default async function NewUserPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const actor = await requirePermission("users.write");
  const params = await searchParams;
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  return (
    <div className="max-w-xl">
      <PageIntro kicker="Users" title="Create an account." lede="Staff can create a household USER. Only an admin can assign STAFF or ADMIN." />
      <Flash error={one(params.error)} />
      <UserForm roles={roles} actorIsAdmin={actor.role === "ADMIN"} />
    </div>
  );
}
