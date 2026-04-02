import React, { useEffect, useMemo, useState, useCallback } from "react";
import { api } from "../api/http";
import DishCard from "../components/DishCard";
import { useDispatch } from "react-redux";
import { addItemBackend } from "../store/cartSlice";
import { Helmet } from "react-helmet-async";

export default function Menu() {
  const dispatch = useDispatch();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);

  const [category, setCategory] = useState("all");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const limit = 12;

  // 🔥 Query params builder
  const queryParams = useMemo(() => {
    const params = { page, limit, sort };

    if (category !== "all") params.category = category;
    if (q.trim()) params.q = q.trim();

    return params;
  }, [category, q, sort, page]);

  // 🔥 Fetch menu
  useEffect(() => {
    let mounted = true;

    async function load() {
      setLoading(true);

      try {
        const res = await api.get("/menu", { params: queryParams });

        if (!mounted) return;

        setItems(res.data?.data?.items || []);
        setTotalPages(res.data?.data?.totalPages || 1);
      } catch (e) {
        if (mounted) setItems([]);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    load();

    return () => {
      mounted = false;
    };
  }, [queryParams]);

  // 🔥 Add to cart (backend sync)
  const onAddToCart = useCallback(
    (item) => {
      dispatch(
        addItemBackend({
          menuItemId: item._id,
          name: item.name,
          price: item.price,
          imageUrl: item.imageUrl,
          ratingAvg: item.ratingAvg,
          ratingCount: item.ratingCount,
          category: item.category,
          quantity: 1
        })
      );
    },
    [dispatch]
  );

  return (
    <div className="py-8 text-black dark:text-white">
      <Helmet>
        <title>Aurora Bistro | Menu</title>
      </Helmet>

      {/* HEADER */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-black dark:text-white">Menu</h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-white/70">
            Search, filter, and add dishes to cart.
          </p>
        </div>

        {/* FILTERS */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Search dishes..."
            className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-2 text-sm text-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300 sm:w-64 dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-white/40 dark:focus:ring-white/20"
          />

          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-2 text-sm text-black focus:outline-none focus:ring-2 focus:ring-gray-300 dark:border-white/10 dark:bg-black/80 dark:text-white dark:focus:ring-white/20"
          >
            <option value="all">All categories</option>
            <option value="starters">Starters</option>
            <option value="main">Main Course</option>
            <option value="desserts">Desserts</option>
          </select>

          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-2 text-sm text-black focus:outline-none focus:ring-2 focus:ring-gray-300 dark:border-white/10 dark:bg-black/80 dark:text-white dark:focus:ring-white/20"
          >
            <option value="newest">Newest</option>
            <option value="rating">Top rated</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* LOADING */}
      {loading ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 12 }).map((_, idx) => (
            <div
              key={idx}
              className="h-56 animate-pulse rounded-2xl bg-gray-200 dark:bg-white/5"
            />
          ))}
        </div>
      ) : (
        <>
          {/* EMPTY STATE */}
          {items.length === 0 ? (
            <div className="mt-6 text-center text-gray-600 dark:text-white/60">
              No dishes found. Try changing filters.
            </div>
          ) : (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <DishCard
                  key={item._id}
                  item={item}
                  onAddToCart={onAddToCart}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* PAGINATION */}
      <div className="mt-6 flex items-center justify-between">
        <button
          className="rounded-2xl border border-gray-300 bg-white px-4 py-2 text-sm text-black hover:bg-gray-100 dark:border-white/10 dark:bg-white/5 dark:text-white/70 dark:hover:bg-white/10 disabled:opacity-50"
          disabled={page <= 1 || loading}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
        >
          Previous
        </button>

        <div className="text-sm text-gray-600 dark:text-white/60">
          Page {page} / {totalPages}
        </div>

        <button
          className="rounded-2xl border border-gray-300 bg-white px-4 py-2 text-sm text-black hover:bg-gray-100 dark:border-white/10 dark:bg-white/5 dark:text-white/70 dark:hover:bg-white/10 disabled:opacity-50"
          disabled={loading || page >= totalPages}
          onClick={() => setPage((p) => p + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}