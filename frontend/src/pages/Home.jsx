import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { api } from "../api/http";
import DishCard from "../components/DishCard";
import { useDispatch } from "react-redux";
import { addItem } from "../store/cartSlice";
import { Helmet } from "react-helmet-async";

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  function onAddToCart(item) {
    dispatch(
      addItem({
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
  }

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const res = await api.get("/menu", { params: { limit: 6, page: 1 } });
        if (mounted) setFeatured(res.data?.data?.items || []);
      } catch (e) {
        if (mounted) setFeatured([]);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="pb-10 pt-8">
      <Helmet>
        <title>Aurora Bistro | Restaurant</title>
      </Helmet>
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 shadow-soft md:p-10">
        <div className="absolute -left-24 -top-24 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-28 -right-28 h-72 w-72 rounded-full bg-white/10 blur-3xl" />

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-neutral-950/40 px-4 py-2 text-xs text-white/70">
            Premium dining experience
            <span className="h-1 w-1 rounded-full bg-emerald-400" />
            Fast delivery
          </div>

          <h1 className="mt-5 text-4xl font-semibold tracking-tight text-white md:text-5xl">
            Aurora Bistro
            <span className="block text-white/70">crafted for modern cravings</span>
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/70 md:text-base">
            Glassmorphism vibes, bold flavors, and a smooth ordering flow. Explore our menu, add
            items to cart, and checkout in seconds.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={() => navigate("/menu")}
              className="rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-neutral-950 hover:bg-white/90"
            >
              Order Now
            </button>
            <button
              onClick={() => navigate("/checkout")}
              className="rounded-2xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white/80 hover:bg-white/10"
            >
              Book Table
            </button>
          </div>
        </motion.div>
      </section>

      <section className="mt-10">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-xl font-semibold text-white">Featured dishes</h2>
          <button
            type="button"
            className="text-sm text-white/70 hover:text-white"
            onClick={() => navigate("/menu")}
          >
            View menu
          </button>
        </div>

        {loading ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="h-56 animate-pulse rounded-2xl bg-white/5" />
            ))}
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((item) => (
              <DishCard key={item._id} item={item} onAddToCart={onAddToCart} />
            ))}
          </div>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-white">Testimonials</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {[
            {
              name: "Maya R.",
              text: "Fast delivery and the truffle fries are unreal. The whole UI feels premium."
            },
            {
              name: "Jordan K.",
              text: "Checkout is smooth on mobile. Loved the glassy look and dish cards."
            },
            {
              name: "Samira T.",
              text: "Menu filters are quick and the order history is super clear."
            }
          ].map((t) => (
            <div key={t.name} className="rounded-3xl border border-white/10 bg-white/5 p-5">
              <div className="text-sm font-semibold text-white">{t.name}</div>
              <div className="mt-2 text-sm text-white/70">{t.text}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10 grid gap-4 md:grid-cols-3">
        {[
          { title: "Fresh & fast", text: "Optimized ordering flow with reliable delivery windows." },
          { title: "Glass UI", text: "Premium look with smooth micro-interactions and responsive layout." },
          { title: "Secure auth", text: "JWT auth, bcrypt hashing, and audit trail for key actions." }
        ].map((b) => (
          <div key={b.title} className="rounded-3xl border border-white/10 bg-white/5 p-5">
            <div className="text-sm font-semibold text-white">{b.title}</div>
            <div className="mt-2 text-sm text-white/70">{b.text}</div>
          </div>
        ))}
      </section>
    </div>
  );
}

