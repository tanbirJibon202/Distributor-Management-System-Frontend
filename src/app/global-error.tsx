"use client";

/**
 * Last resort when the root layout itself fails. It renders its own document
 * without the app's stylesheet, so it carries minimal inline styles and
 * follows the OS colour scheme.
 */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", minHeight: "100vh", display: "grid", placeItems: "center", colorScheme: "light dark" }}>
        <title>Something went wrong · DMS</title>
        <main style={{ maxWidth: 420, padding: 24, textAlign: "center" }}>
          <h1 style={{ fontSize: 24, marginBottom: 8 }}>DMS couldn&apos;t load</h1>
          <p style={{ opacity: 0.75, marginBottom: 20 }}>A problem stopped the app from starting. Try again — if it keeps happening, the API may be unavailable.</p>
          <button onClick={() => retry()} style={{ padding: "10px 18px", borderRadius: 8, border: 0, background: "#0f8a80", color: "#fff", fontWeight: 600, cursor: "pointer" }}>
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
