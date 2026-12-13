export default function GlobalLoading() {
  return (
    <div className="container-luxury py-16 sm:py-24 animate-pulse space-y-6">
      <div className="h-4 w-36 rounded bg-ivory-deep" />
      <div className="h-9 w-72 sm:w-96 rounded bg-ivory-deep" />
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6 pt-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="rounded-xl bg-white border border-ivory-deep overflow-hidden">
            <div className="h-36 sm:h-48 bg-ivory-deep/80" />
            <div className="p-4 space-y-2.5">
              <div className="h-4 w-3/4 rounded bg-ivory-deep" />
              <div className="h-3 w-1/2 rounded bg-ivory-deep/70" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
