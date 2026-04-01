export default function MainLoading() {
  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Title skeleton */}
        <div className="text-center space-y-3">
          <div className="h-10 w-64 bg-gray-200 animate-pulse rounded mx-auto" />
          <div className="h-5 w-48 bg-gray-200 animate-pulse rounded mx-auto" />
        </div>

        {/* Card skeletons */}
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-lg border border-gray-200 p-4 space-y-3">
              <div className="h-5 w-3/4 bg-gray-200 animate-pulse rounded" />
              <div className="h-4 w-1/2 bg-gray-200 animate-pulse rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
