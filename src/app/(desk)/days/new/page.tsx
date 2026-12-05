import { DayForm } from "@/components/day-form";
import { Flash, PageIntro, one } from "@/components/ui";

export const metadata = { title: "Mark a day" };

export default async function NewDayPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  return (
    <div className="max-w-2xl">
      <PageIntro kicker="New day" title="Five answers for one date." lede="Mark yes or no on vegetable, fruit, grain, protein, and dairy. You can queue GROUP_GAP after the day is saved." />
      <Flash error={one(params.error)} />
      <DayForm />
    </div>
  );
}
