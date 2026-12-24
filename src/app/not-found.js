import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="max-w-2xl mx-auto px-4 py-24 text-center">
      <p className="text-sm font-semibold uppercase tracking-widest text-accent mb-3">
        404 — Not Found
      </p>
      <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-ink mb-4">
        This page couldn&apos;t be found.
      </h1>
      <p className="text-ink-secondary mb-8 max-w-md mx-auto">
        The product or category you were looking for may have moved. Browse our curated
        electronics catalog instead.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-ink text-white text-sm font-semibold hover:bg-slate-800 transition-colors"
        >
          Back to Home
        </Link>
        <Link
          href="/products/all"
          className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-white border border-slate-200 text-ink text-sm font-semibold hover:bg-slate-50 transition-colors"
        >
          Browse All Products
        </Link>
      </div>
    </main>
  );
}
