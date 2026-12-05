"use client";

export function PrintButton({ label = "Print filing" }: { label?: string }) {
  return (
    <button type="button" className="inline-flex rounded-full border border-line bg-elev px-4 py-2 text-sm font-semibold" onClick={() => window.print()}>
      {label}
    </button>
  );
}
