import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-dvh flex items-center justify-center bg-paper text-ink p-6">
      <div className="max-w-lg w-full border border-rule-strong p-8 bg-paper-2">
        <p className="font-mono text-xs uppercase tracking-widest text-muted mb-3">
          HTTP 404
        </p>
        <h1 className="font-display text-3xl font-extrabold mb-3">
          Page not found.
        </h1>
        <p className="text-sm text-ink-2 mb-6">
          That route is not part of this portfolio. Return to the main Engineering Workbench to inspect shipped systems and case studies.
        </p>
        <Link href="/" className="arch-btn">
          Return to Workbench
        </Link>
      </div>
    </main>
  );
}
