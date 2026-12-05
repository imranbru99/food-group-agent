import Link from "next/link";
import { loginAction } from "@/server/auth-actions";
import { Flash, Field, PageIntro, one } from "@/components/ui";
import { btnPrimary } from "@/components/styles";

export const metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const params = await searchParams;
  const nextPath = one(params.next) || "/desk";
  return (
    <div className="mx-auto max-w-md">
      <PageIntro
        kicker="Sign in"
        title="Back to the plate."
        lede="Household accounts open on the day desk. Staff and admins open on the admin desk."
      />
      <Flash error={one(params.error)} />
      <form action={loginAction} className="grid gap-4">
        <input type="hidden" name="next" value={nextPath} />
        <Field label="Email" name="email" type="email" required autoComplete="username" />
        <Field label="Password" name="password" type="password" required autoComplete="current-password" />
        <button className={btnPrimary} type="submit">
          Sign in
        </button>
      </form>
      <p className="mt-4 text-sm text-muted">
        New here? <Link className="font-semibold text-terra" href="/register">Create a household account</Link>
      </p>
    </div>
  );
}
