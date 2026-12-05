"use client";

export function ErrorState({ reset, digest }: { reset: () => void; digest?: string }) {
  return (
    <main className="shell py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-terra">Page paused</p>
      <h1 className="mt-2 font-display text-4xl">Empty Plate could not finish this view.</h1>
      <p className="mt-4 max-w-xl text-muted">
        Day marks already saved stay on the clay table. There is no /500 route. Open the server-error page if you need a stable address, then try the view again.
      </p>
      {digest ? <p className="mt-3 text-sm text-muted">Reference {digest}</p> : null}
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" className="rounded-full bg-terra px-4 py-2 text-sm font-semibold text-on-terra" onClick={() => reset()}>
          Try again
        </button>
        <a className="rounded-full border border-line px-4 py-2 text-sm font-semibold" href="/server-error">
          Server error
        </a>
      </div>
    </main>
  );
}
