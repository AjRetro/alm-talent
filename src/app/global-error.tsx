"use client";

import React, { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("ALM Fatal Global Layout Error:", error);
  }, [error]);

  return (
    <html lang="en">
      <head>
        <title>System Error — ALM Agency</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: "#09090b",
          color: "#fafafa",
          fontFamily:
            '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            maxWidth: "480px",
            width: "90%",
            margin: "24px auto",
            backgroundColor: "rgba(255, 255, 255, 0.04)",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            borderRadius: "24px",
            padding: "36px 28px",
            textAlign: "center",
            boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
            backdropFilter: "blur(20px)",
          }}
        >
          {/* Badge */}
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "16px",
              backgroundColor: "rgba(244, 63, 94, 0.15)",
              border: "1px solid rgba(244, 63, 94, 0.3)",
              color: "#fb7185",
              margin: "0 auto 20px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "24px",
            }}
          >
            !
          </div>

          <div
            style={{
              fontSize: "10px",
              fontWeight: 800,
              textTransform: "uppercase",
              letterSpacing: "0.2em",
              color: "#a1a1aa",
              marginBottom: "8px",
            }}
          >
            ALM Architecture Protocol
          </div>

          <h1
            style={{
              fontSize: "24px",
              fontWeight: 800,
              letterSpacing: "-0.02em",
              color: "#ffffff",
              margin: "0 0 12px",
            }}
          >
            Application Interrupted
          </h1>

          <p
            style={{
              fontSize: "13px",
              lineHeight: 1.6,
              color: "#d4d4d8",
              margin: "0 0 20px",
            }}
          >
            A root-level layout disruption occurred. Your account credentials and data remain safe and encrypted.
          </p>

          {error?.digest && (
            <div
              style={{
                display: "inline-block",
                padding: "4px 12px",
                borderRadius: "8px",
                backgroundColor: "rgba(255, 255, 255, 0.05)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
                fontSize: "11px",
                fontFamily: "monospace",
                color: "#a1a1aa",
                marginBottom: "24px",
              }}
            >
              Digest: {error.digest}
            </div>
          )}

          <div
            style={{
              display: "flex",
              gap: "12px",
              flexDirection: "column",
              width: "100%",
            }}
          >
            <button
              onClick={() => reset()}
              style={{
                width: "100%",
                padding: "14px 20px",
                borderRadius: "12px",
                backgroundColor: "#ffffff",
                color: "#09090b",
                fontWeight: 700,
                fontSize: "11px",
                textTransform: "uppercase",
                letterSpacing: "0.15em",
                border: "none",
                cursor: "pointer",
                transition: "all 0.2s ease",
              }}
            >
              Restore Session
            </button>

            <a
              href="/"
              style={{
                width: "100%",
                padding: "14px 20px",
                borderRadius: "12px",
                backgroundColor: "rgba(255, 255, 255, 0.08)",
                color: "#ffffff",
                fontWeight: 700,
                fontSize: "11px",
                textTransform: "uppercase",
                letterSpacing: "0.15em",
                border: "1px solid rgba(255, 255, 255, 0.1)",
                textDecoration: "none",
                display: "inline-block",
                boxSizing: "border-box",
              }}
            >
              Return Home
            </a>
          </div>

          <p
            style={{
              fontSize: "9px",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.18em",
              color: "#71717a",
              margin: "24px 0 0",
            }}
          >
            ALM Talent & Events • Disaster Recovery
          </p>
        </div>
      </body>
    </html>
  );
}

