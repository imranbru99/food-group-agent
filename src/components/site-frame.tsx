import Link from "next/link";
import { CLINICIAN_LINE } from "@/lib/constants";
import { logoutAction } from "@/server/auth-actions";
import { ThemeToggle } from "@/components/theme-toggle";
import { btnGhost } from "@/components/styles";
import type { SessionUser } from "@/lib/types";

const links = [
  ["/plate", "Plate"],
  ["/groups", "Groups"],
  ["/gaps", "Gaps"],
  ["/journal", "Journal"],
  ["/pricing", "Pricing"],
  ["/about", "About"],
  ["/contact", "Contact"],
];

export function SiteFrame({
  children,
  user,
  companyName,
}: {
  children: React.ReactNode;
  user: SessionUser | null;
  companyName: string;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-line bg-elev/90">
        <div className="shell flex flex-wrap items-center justify-between gap-3 py-4">
          <Link href="/" className="font-display text-2xl text-ink">
            {companyName}
          </Link>
          <nav className="hidden flex-wrap items-center gap-4 text-sm font-semibold md:flex" aria-label="Public">
            {links.map(([href, label]) => (
              <Link key={href} href={href} className="hover:text-terra">
                {label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {user ? (
              <>
                <Link className={btnGhost} href={user.role === "USER" ? "/desk" : "/admin"}>
                  {user.role === "USER" ? "Desk" : "Admin"}
                </Link>
                <form action={logoutAction}>
                  <button className={btnGhost} type="submit">
                    Sign out
                  </button>
                </form>
              </>
            ) : (
              <Link className={btnGhost} href="/login">
                Sign in
              </Link>
            )}
          </div>
        </div>
        <details className="shell pb-3 md:hidden">
          <summary className="cursor-pointer text-sm font-semibold">Menu</summary>
          <nav className="mt-2 flex flex-col gap-2 text-sm font-semibold" aria-label="Public mobile">
            {links.map(([href, label]) => (
              <Link key={href} href={href}>
                {label}
              </Link>
            ))}
          </nav>
        </details>
      </header>
      <main id="main" className="shell flex-1 py-10">
        {children}
      </main>
      <footer className="border-t border-line bg-charcoal text-on-charcoal">
        <div className="shell grid gap-4 py-8 md:grid-cols-3">
          <div>
            <p className="font-display text-xl">{companyName}</p>
            <p className="mt-2 text-sm leading-relaxed opacity-80">A five-segment plate for one day. Yes or no. Nothing weighed.</p>
          </div>
          <div className="text-sm leading-relaxed">
            <p>{CLINICIAN_LINE}</p>
          </div>
          <div className="text-sm">
            <p>Imran Ahmed</p>
            <p>me@imrandev.bd</p>
            <p>
              <a className="underline" href="https://github.com/imranbru99">
                github.com/imranbru99
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
