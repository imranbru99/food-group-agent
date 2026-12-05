import Link from "next/link";
import { CLINICIAN_LINE } from "@/lib/constants";
import { logoutAction } from "@/server/auth-actions";
import { SideNav } from "@/components/side-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { btnGhost } from "@/components/styles";
import type { SessionUser } from "@/lib/types";

const items = [
  { href: "/desk", label: "Today" },
  { href: "/days", label: "Days" },
  { href: "/filings", label: "Filings" },
  { href: "/notifications", label: "Notices" },
  { href: "/profile", label: "Profile" },
  { href: "/account", label: "Account" },
];

export function DeskFrame({ children, user }: { children: React.ReactNode; user: SessionUser }) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-line bg-elev">
        <div className="shell flex flex-wrap items-center justify-between gap-3 py-4">
          <Link href="/desk" className="font-display text-2xl">
            Empty Plate
          </Link>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted">{user.name}</span>
            <ThemeToggle />
            {user.role !== "USER" ? (
              <Link className={btnGhost} href="/admin">
                Admin
              </Link>
            ) : null}
            <Link className={btnGhost} href="/">
              Site
            </Link>
            <form action={logoutAction}>
              <button className={btnGhost} type="submit">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      <div className="shell grid gap-8 py-8 md:grid-cols-[200px_1fr]">
        <SideNav items={items} />
        <main id="main">{children}</main>
      </div>
      <footer className="border-t border-line">
        <p className="shell py-6 text-sm text-muted">{CLINICIAN_LINE}</p>
      </footer>
    </div>
  );
}
