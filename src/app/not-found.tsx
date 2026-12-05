import Link from "next/link";

export default function RootNotFound() {
  return (
    <main className="shell py-20">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-terra">Missing page</p>
      <h1 className="mt-2 font-display text-4xl">Empty Plate cannot find that address.</h1>
      <p className="mt-4 text-muted">Try the public site, or sign in if the page sits on the desk.</p>
      <Link className="mt-6 inline-flex rounded-full bg-terra px-4 py-2 text-sm font-semibold text-on-terra" href="/">
        Home
      </Link>
    </main>
  );
}
