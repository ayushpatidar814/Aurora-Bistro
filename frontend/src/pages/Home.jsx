import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { api } from "../api/http";
import DishCard from "../components/DishCard";
import { useDispatch } from "react-redux";
import { addItemBackend } from "../store/cartSlice";
import { Helmet } from "react-helmet-async";

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [addingId, setAddingId] = useState(null);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  async function onAddToCart(item) {
    try {
      setAddingId(item._id);

      await dispatch(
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
      ).unwrap();

    } catch (err) {
      console.error(err);
    } finally {
      setAddingId(null);
    }
  }

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        setLoading(true);
        setError("");

        const res = await api.get("/menu", {
          params: { limit: 6, page: 1 },
          signal: controller.signal
        });

        setFeatured(res.data?.data?.items || []);
      } catch (e) {
        if (e.name !== "CanceledError") {
          setError("Failed to load menu");
          setFeatured([]);
        }
      } finally {
        setLoading(false);
      }
    }

    load();

    return () => controller.abort();
  }, []);

  return (
    <div className="pb-10 pt-8 text-gray-900 darK:text-white">
      <Helmet>
        <title>Aurora Bistro | Restaurant</title>
      </Helmet>

      {/* HERO */}
      <section className="relative overflow-hidden rounded-3xl border border-gray-200 dark:border-white/10 bg-gray-100 dark:bg-white/5 p-6 shadow-soft md:p-10">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-4xl font-semibold text-gray-900 dark:text-white md:text-5xl">
            Aurora Bistro
          </h1>

          <p className="mt-4 text-gray-600 dark:text-white/70">
            Premium dining experience with fast delivery.
          </p>

          <div className="mt-6 flex gap-3 dark:text-white">
            <button
              onClick={() => navigate("/menu")}
              className="btn-primary"
            >
              Order Now
            </button>

            <button
              onClick={() => navigate("/checkout")}
              className="btn-secondary"
            >
              Book Table
            </button>
          </div>
        </motion.div>
      </section>

      {/* FEATURED */}
      <section className="mt-10">
        <div className="flex justify-between">
          <h2 className="text-xl text-gray-900 dark:text-white">Featured dishes</h2>
          <button onClick={() => navigate("/menu")} className="text-gray-600 dark:text-white/70">
            View menu
          </button>
        </div>

        {/* ERROR */}
        {error && (
          <div className="mt-4 text-red-500 dark:text-red-400 text-sm">{error}</div>
        )}

        {/* LOADING */}
        {loading ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-56 animate-pulse bg-gray-200 dark:bg-white/5 rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((item) => (
              <DishCard
                key={item._id}
                item={item}
                onAddToCart={onAddToCart}
                loading={addingId === item._id} // 👈 pass loading
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}