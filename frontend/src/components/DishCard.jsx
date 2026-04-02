import React from "react";
import RatingStars from "./RatingStars";

export default function DishCard({ item, onAddToCart }) {
  return (
    <div className="group overflow-hidden rounded-2xl border border-black/10 bg-white/5 dark:border-white/10 bg-white dark:bg-white/5 shadow-soft backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-black/5 dark:hover:bg-white/10">
      <div className="relative">
        <img
          src={item.imageUrl}
          alt={item.name}
          loading="lazy"
          className="h-40 w-full object-cover transition duration-300 group-hover:scale-[1.02]"
        />
        <div className="absolute left-3 top-3 rounded-xl bg-black/50 dark:bg-neutral-950/50 px-2 py-1 text-xs text-white">
          {item.category}
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="line-clamp-1 text-base font-semibold text-black dark:text-white">{item.name}</h3>
            <p className="mt-1 line-clamp-2 text-sm text-black/60 dark:text-white/60">{item.description}</p>
          </div>
          <div className="text-right">
            <div className="text-sm font-semibold text-black/90 dark:text-white/90">${Number(item.price).toFixed(2)}</div>
            <div className="mt-2">
              <RatingStars ratingAvg={item.ratingAvg} ratingCount={item.ratingCount} />
            </div>
          </div>
        </div>

        <button
          className="mt-4 w-full rounded-xl bg-black text-white dark:bg-white px-4 py-2 text-sm font-medium dark:text-neutral-950 hover:opacity-90"
          type="button"
          onClick={() => onAddToCart(item)}
        >
          Add to cart
        </button>
      </div>
    </div>
  );
}

