"use client";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "Georgia, serif", background: "#f3ecdf", color: "#2c211c", margin: 0 }}>
        <main style={{ maxWidth: 640, margin: "4rem auto", padding: "0 1.5rem" }}>
          <p style={{ letterSpacing: "0.14em", textTransform: "uppercase", color: "#c45c3e" }}>Page paused</p>
          <h1 style={{ fontSize: "2.4rem", lineHeight: 1.1 }}>Empty Plate could not render this page.</h1>
          <p>Day marks already stored are unchanged. There is no /500 route. Try again, or open /server-error once the app responds.</p>
          {error.digest ? <p>Reference {error.digest}</p> : null}
          <button type="button" onClick={() => reset()} style={{ marginTop: "1rem", padding: "0.6rem 1rem", background: "#c45c3e", color: "#fff8f4", border: 0, borderRadius: 999 }}>
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
