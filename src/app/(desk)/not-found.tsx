import Link from "next/link";

export default function DeskNotFound() {
  return (
    <div>
      <h1 className="font-display text-4xl">That day is not on your desk.</h1>
      <p className="mt-3 text-muted">It may belong to another account, or the link is old.</p>
      <Link className="mt-4 inline-flex text-sm font-semibold text-terra" href="/days">
        All days
      </Link>
    </div>
  );
}
