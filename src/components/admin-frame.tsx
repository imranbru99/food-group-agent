import Link from "next/link";
import { CLINICIAN_LINE } from "@/lib/constants";
import { logoutAction } from "@/server/auth-actions";
import { SideNav } from "@/components/side-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { btnGhost } from "@/components/styles";
import type { SessionUser } from "@/lib/types";

const items = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/days", label: "Days" },
  { href: "/admin/filings", label: "Filings" },
  { href: "/admin/jobs", label: "Jobs" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/roles", label: "Roles" },
  { href: "/admin/journal", label: "Journal" },
  { href: "/admin/messages", label: "Messages" },
  { href: "/admin/notifications", label: "Notices" },
  { href: "/admin/audit", label: "Audit" },
  { href: "/admin/content", label: "Content" },
  { href: "/admin/media", label: "Media" },
  { href: "/admin/settings", label: "Settings" },
];

export function AdminFrame({
  children,
  user,
  gapOn,
}: {
  children: React.ReactNode;
  user: SessionUser;
  gapOn: boolean;
}) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-line bg-charcoal text-on-charcoal">
        <div className="shell flex flex-wrap items-center justify-between gap-3 py-4">
          <div>
            <Link href="/admin" className="font-display text-2xl">
              Empty Plate desk
            </Link>
            <p className="text-xs uppercase tracking-[0.16em] opacity-70">gapEnabled {gapOn ? "on" : "off"}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span>
              {user.name} · {user.role}
            </span>
            <ThemeToggle />
            <Link className={btnGhost} href="/desk">
              My days
            </Link>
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
      <div className="shell grid gap-8 py-8 md:grid-cols-[210px_1fr]">
        <SideNav items={items} />
        <main id="main">{children}</main>
      </div>
      <footer className="border-t border-line">
        <p className="shell py-6 text-sm text-muted">{CLINICIAN_LINE}</p>
      </footer>
    </div>
  );
}
