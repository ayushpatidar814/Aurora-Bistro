import React from "react";

export default function RatingStars({ ratingAvg = 0, ratingCount = 0 }) {
  const value = Number(ratingAvg) || 0;
  const full = Math.round(value);

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-0.5 text-yellow-500 dark:text-yellow-300">
        {Array.from({ length: 5 }, (_, idx) => {
          const i = idx + 1;
          const isFull = i <= full;
          return (
            <span key={idx} className="text-xs">
              {isFull ? "*" : "."}
            </span>
          );
        })}
      </div>
      <div className="text-xs text-black/60 dark:text-white/60">
        {value ? value.toFixed(1) : "New"}
        {ratingCount ? ` (${ratingCount})` : ""}
      </div>
    </div>
  );
}

