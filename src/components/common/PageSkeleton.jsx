export default function PageSkeleton() {
  return (
    <main
      role="status"
      aria-label="Loading page"
      className="min-h-screen bg-slate-100 p-6 sm:p-10"
    >
      <div className="mx-auto max-w-6xl animate-pulse space-y-6">
        <div className="h-8 w-56 rounded-lg bg-slate-200" />
        <div className="h-4 w-80 max-w-full rounded bg-slate-200" />
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="h-28 rounded-2xl bg-white shadow-sm" />
          ))}
        </div>
        <div className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
          <div className="h-6 w-40 rounded bg-slate-200" />
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="h-12 rounded-lg bg-slate-100" />
          ))}
        </div>
      </div>
      <span className="sr-only">Loading page content…</span>
    </main>
  );
}
