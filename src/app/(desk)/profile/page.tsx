import { saveProfile } from "@/server/account-actions";
import { requireUser } from "@/server/session";
import { CheckField, Field, Flash, PageIntro, TextArea, one } from "@/components/ui";
import { btnPrimary } from "@/components/styles";

export const metadata = { title: "Profile" };

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ notice?: string; error?: string }> }) {
  const user = await requireUser();
  const params = await searchParams;
  return (
    <div className="max-w-xl">
      <PageIntro kicker="Profile" title="How the desk knows you." lede="The table note is a line for yourself, such as which meal you usually mark. It is not a filing." />
      <Flash notice={one(params.notice)} error={one(params.error)} />
      <form action={saveProfile} className="grid gap-4">
        <Field label="Name" name="name" defaultValue={user.name} required />
        <Field label="Phone" name="phone" defaultValue={user.phone} />
        <Field label="Address" name="address" defaultValue={user.address} />
        <TextArea label="Table note" name="tableNote" defaultValue={user.tableNote} rows={4} />
        <CheckField label="Notify when GROUP_GAP files" name="notifyOnGap" defaultChecked={user.notifyOnGap} />
        <button className={btnPrimary} type="submit">
          Save profile
        </button>
      </form>
    </div>
  );
}
