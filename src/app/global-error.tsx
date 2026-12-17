"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";
import { reportError } from "@/lib/monitoring";

/**
 * Last line of defence: replaces the root layout when it crashes, so it can't
 * rely on the app's CSS or fonts. Inline styles only.
 */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    reportError(error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "system-ui, sans-serif",
          color: "#0a0a0a",
          background: "#fafafa",
          textAlign: "center",
          padding: 24,
        }}
      >
        <title>Something went wrong | Harmony</title>
        <div>
          <h1 style={{ fontSize: 28, margin: 0, letterSpacing: "-0.02em" }}>Harmony isn&apos;t working right now</h1>
          <p style={{ color: "#737373", marginTop: 12 }}>Please try again in a moment.</p>
          <button
            type="button"
            onClick={retry}
            style={{
              marginTop: 24,
              height: 44,
              padding: "0 20px",
              border: 0,
              borderRadius: 999,
              background: "#3674b5",
              color: "#fff",
              fontSize: 14,
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
