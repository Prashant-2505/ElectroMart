export default function Loading() {
  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="skeleton h-[420px] w-full rounded-2xl mb-12" />
      <div className="flex items-center justify-between mb-6">
        <div className="skeleton h-8 w-56 rounded-lg" />
        <div className="skeleton h-5 w-24 rounded-lg" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden"
          >
            <div className="skeleton aspect-[4/3] w-full" />
            <div className="p-4 space-y-3">
              <div className="skeleton h-3 w-16 rounded" />
              <div className="skeleton h-5 w-3/4 rounded" />
              <div className="skeleton h-5 w-1/2 rounded" />
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
