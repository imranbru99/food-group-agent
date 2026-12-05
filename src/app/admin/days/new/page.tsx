import { prisma } from "@/lib/db";
import { DayForm } from "@/components/day-form";
import { Flash, PageIntro, one } from "@/components/ui";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New day" };

export default async function AdminNewDayPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requirePermission("days.write.all");
  const params = await searchParams;
  const users = await prisma.user.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, email: true } });
  return (
    <div className="max-w-2xl">
      <PageIntro kicker="New day" title="Mark a plate for an account." lede="Choose the person, the date, and the five answers. One date can hold one plate per person." />
      <Flash error={one(params.error)} />
      <DayForm users={users} />
    </div>
  );
}
