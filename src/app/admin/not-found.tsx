import Link from "next/link";

export default function AdminNotFound() {
  return (
    <div>
      <h1 className="font-display text-4xl">That desk record is gone.</h1>
      <Link className="mt-4 inline-flex text-sm font-semibold text-terra" href="/admin">
        Overview
      </Link>
    </div>
  );
}
