import React from "react";

/**
 * Shimmer skeleton loader for slow network connections.
 * type: "table" | "cards" | "stats"
 */
const SkeletonLoader = ({ type = "table", rows = 5 }) => {
  if (type === "stats") {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-28 bg-blush rounded-2xl border border-border-theme" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="bg-white p-6 rounded-2xl border border-border-theme space-y-3"
            >
              <div className="h-4 w-28 bg-blush rounded" />
              <div className="h-8 w-24 bg-blush-deep rounded" />
              <div className="h-3 w-40 bg-blush/60 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (type === "cards") {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-pulse">
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="bg-white p-5 rounded-2xl border border-border-theme space-y-3"
          >
            <div className="flex justify-between">
              <div className="h-4 w-32 bg-blush rounded" />
              <div className="h-5 w-16 bg-blush-deep rounded-full" />
            </div>
            <div className="h-3 w-full bg-blush/60 rounded" />
            <div className="h-3 w-3/4 bg-blush/60 rounded" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-border-theme overflow-hidden animate-pulse">
      <div className="bg-blush/70 h-11 border-b border-border-theme" />
      <div className="divide-y divide-border-theme">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="px-4 py-4 flex items-center gap-4">
            <div className="h-4 w-8 bg-blush rounded" />
            <div className="h-4 w-24 bg-blush-deep rounded" />
            <div className="h-4 flex-1 bg-blush/60 rounded" />
            <div className="h-4 w-20 bg-blush rounded" />
            <div className="h-4 w-16 bg-blush/60 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
};

export default SkeletonLoader;
