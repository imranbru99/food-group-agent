import Link from "next/link";
import { registerAction } from "@/server/auth-actions";
import { Flash, Field, PageIntro, one } from "@/components/ui";
import { btnPrimary } from "@/components/styles";

export const metadata = { title: "Register" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  return (
    <div className="mx-auto max-w-md">
      <PageIntro
        kicker="Register"
        title="A household account."
        lede="New accounts are USER. You can mark your own days. You cannot see anyone else's plate, delete a user, or edit roles."
      />
      <Flash error={one(params.error)} />
      <form action={registerAction} className="grid gap-4">
        <Field label="Name" name="name" required autoComplete="name" />
        <Field label="Email" name="email" type="email" required autoComplete="email" />
        <Field label="Password" name="password" type="password" required autoComplete="new-password" hint="8 or more characters, with a letter and a number." />
        <Field label="Confirm password" name="confirm" type="password" required autoComplete="new-password" />
        <button className={btnPrimary} type="submit">
          Create account
        </button>
      </form>
      <p className="mt-4 text-sm text-muted">
        Already marked a day here? <Link className="font-semibold text-terra" href="/login">Sign in</Link>
      </p>
    </div>
  );
}
