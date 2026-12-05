"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function SideNav({ items }: { items: { href: string; label: string }[] }) {
  const path = usePathname();
  return (
    <nav className="flex flex-col gap-1" aria-label="Section">
      {items.map((item) => {
        const active = item.href === "/admin" || item.href === "/desk" ? path === item.href : path === item.href || path.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-xl px-3 py-2 text-sm font-semibold ${active ? "bg-terra text-on-terra" : "text-ink hover:bg-soft"}`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
