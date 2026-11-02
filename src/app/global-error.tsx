"use client";

// Last resort when the root layout itself fails. It must render its own <html> and <body>,
// and can't rely on our CSS or fonts having loaded.
export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#1c1427",
          color: "#fff",
          fontFamily: "monospace",
          textAlign: "center",
        }}
      >
        <div>
          <h1>Quiztopia crashed</h1>
          <p>Please try again in a moment.</p>
          <button type="button" onClick={reset} style={{ padding: "8px 16px", cursor: "pointer" }}>
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
