'use client';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-dvh flex items-center justify-center bg-paper text-ink p-6">
        <div className="max-w-lg w-full border border-rule-strong p-8 bg-paper-2">
          <p className="font-mono text-xs uppercase tracking-widest text-error mb-3">
            Runtime error
          </p>
          <h2 className="font-display text-2xl font-bold mb-3">
            Something failed to render.
          </h2>
          <p className="text-sm text-ink-2 mb-6">
            {error?.message || 'An unexpected rendering failure occurred.'}
          </p>
          <button type="button" onClick={() => reset()} className="arch-btn">
            Retry view
          </button>
        </div>
      </body>
    </html>
  );
}
