import Link from "next/link";

export default function SiteNotFound() {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-terra">Missing page</p>
      <h1 className="mt-2 font-display text-4xl">That page is not on the plate.</h1>
      <p className="mt-4 max-w-xl text-muted">The address does not match a public page. The day desk and the journal are still where you left them.</p>
      <Link className="mt-6 inline-flex rounded-full bg-terra px-4 py-2 text-sm font-semibold text-on-terra" href="/">
        Back home
      </Link>
    </div>
  );
}
