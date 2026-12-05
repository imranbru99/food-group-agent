import { changePassword } from "@/server/account-actions";
import { requireUser } from "@/server/session";
import { Field, Flash, PageIntro, one } from "@/components/ui";
import { btnPrimary, cardClass } from "@/components/styles";

export const metadata = { title: "Account" };

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ notice?: string; error?: string }> }) {
  const user = await requireUser();
  const params = await searchParams;
  return (
    <div className="max-w-xl">
      <PageIntro kicker="Account" title="Sign-in details." lede="Email stays on this page as a record. Ask an admin if it needs to change. You can replace the password yourself." />
      <Flash notice={one(params.notice)} error={one(params.error)} />
      <p className={`${cardClass} text-sm`}>
        Signed in as <strong>{user.email}</strong> with role {user.role}.
      </p>
      <form action={changePassword} className="mt-6 grid gap-4">
        <Field label="Current password" name="current" type="password" required autoComplete="current-password" />
        <Field label="New password" name="password" type="password" required autoComplete="new-password" />
        <Field label="Confirm new password" name="confirm" type="password" required autoComplete="new-password" />
        <button className={btnPrimary} type="submit">
          Update password
        </button>
      </form>
    </div>
  );
}
