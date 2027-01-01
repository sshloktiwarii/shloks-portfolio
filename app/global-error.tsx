'use client';

import React from 'react';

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
          minHeight: '100dvh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          background: '#16181d',
          color: '#f2f3f5',
          fontFamily: 'ui-sans-serif, system-ui, -apple-system, sans-serif',
        }}
      >
        <div
          style={{
            maxWidth: '480px',
            width: '100%',
            border: '1px solid #3c424d',
            padding: '28px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
          }}
        >
          <h1 style={{ margin: 0, fontSize: '24px', lineHeight: 1.15 }}>
            Something went wrong
          </h1>
          <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.6, color: '#c7ccd4' }}>
            The page encountered an unexpected client error. Reload to reset state, or open the resume PDF directly.
          </p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={reset}
              style={{
                minHeight: '44px',
                padding: '0 20px',
                border: '1px solid #f2f3f5',
                background: '#f2f3f5',
                color: '#16181d',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Try again
            </button>
            <a
              href="/resume.pdf"
              style={{
                minHeight: '44px',
                padding: '0 20px',
                border: '1px solid #596170',
                color: '#f2f3f5',
                display: 'inline-flex',
                alignItems: 'center',
                textDecoration: 'none',
                fontWeight: 600,
              }}
            >
              Open Resume PDF
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
