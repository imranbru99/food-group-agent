import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { DayForm } from "@/components/day-form";
import { Flash, PageIntro, one } from "@/components/ui";
import { can, requireUser } from "@/server/session";

export const metadata = { title: "Edit day" };

export default async function EditDayPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const day = await prisma.dayMark.findUnique({ where: { id } });
  if (!day) notFound();
  if (day.userId !== user.id && !can(user, "days.write.all")) notFound();
  return (
    <div className="max-w-2xl">
      <PageIntro kicker="Edit" title={day.label} lede="Change any yes or no answer. If a mark changes, queue GROUP_GAP again so the filing matches the plate." />
      <Flash error={one(query.error)} />
      <DayForm day={day} />
    </div>
  );
}
