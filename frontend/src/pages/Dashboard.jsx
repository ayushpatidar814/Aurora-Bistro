import React, { useEffect, useMemo, useState } from "react";
import { api } from "../api/http";
import { useSearchParams } from "react-router-dom";

export default function Dashboard() {
  const [searchParams] = useSearchParams();
  const placed = searchParams.get("order") === "placed";

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: {
      line1: "",
      line2: "",
      city: "",
      state: "",
      postalCode: "",
      country: ""
    }
  });

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const [meRes, ordersRes] = await Promise.all([
          api.get("/users/me"),
          api.get("/orders")
        ]);
        if (!mounted) return;
        setUser(meRes.data?.data);
        setOrders(ordersRes.data?.data || []);
        const me = meRes.data?.data;
        setForm({
          name: me?.name || "",
          phone: me?.phone || "",
          address: {
            line1: me?.address?.line1 || "",
            line2: me?.address?.line2 || "",
            city: me?.address?.city || "",
            state: me?.address?.state || "",
            postalCode: me?.address?.postalCode || "",
            country: me?.address?.country || ""
          }
        });
      } catch (e) {
        if (mounted) setError(e?.response?.data?.error?.message || "Failed to load dashboard");
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  async function onUpdate(e) {
    e.preventDefault();
    setError("");
    try {
      const res = await api.put("/users/me", {
        name: form.name,
        phone: form.phone,
        address: {
          line1: form.address.line1,
          line2: form.address.line2 || "",
          city: form.address.city,
          state: form.address.state || "",
          postalCode: form.address.postalCode,
          country: form.address.country || ""
        }
      });
      setUser(res.data?.data);
    } catch (e) {
      setError(e?.response?.data?.error?.message || "Update failed");
    }
  }

  const totalOrders = useMemo(() => orders.length, [orders]);

  return (
    <div className="py-8">
      <h1 className="text-2xl font-semibold text-white">Dashboard</h1>
      {placed ? (
        <div className="mt-4 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-3 text-sm text-emerald-100">
          Order placed successfully.
        </div>
      ) : null}

      {loading ? (
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="h-48 animate-pulse rounded-3xl bg-white/5" />
          ))}
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <section className="rounded-3xl border border-white/10 bg-white/5 p-5 lg:col-span-1">
            <div className="text-sm font-semibold text-white/90">Profile</div>
            {error ? <div className="mt-3 rounded-2xl border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-200">{error}</div> : null}

            <form onSubmit={onUpdate} className="mt-4 space-y-3">
              <input
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-white/20"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Name"
              />
              <input
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-white/20"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                placeholder="Phone (optional)"
              />

              <div className="pt-2 text-sm font-semibold text-white/70">Address</div>
              <input
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-white/20"
                value={form.address.line1}
                onChange={(e) =>
                  setForm((f) => ({ ...f, address: { ...f.address, line1: e.target.value } }))
                }
                placeholder="Line 1"
              />
              <input
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-white/20"
                value={form.address.line2}
                onChange={(e) =>
                  setForm((f) => ({ ...f, address: { ...f.address, line2: e.target.value } }))
                }
                placeholder="Line 2 (optional)"
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-white/20"
                  value={form.address.city}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, address: { ...f.address, city: e.target.value } }))
                  }
                  placeholder="City"
                />
                <input
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-white/20"
                  value={form.address.state}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, address: { ...f.address, state: e.target.value } }))
                  }
                  placeholder="State"
                />
                <input
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-white/20 sm:col-span-2"
                  value={form.address.postalCode}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, address: { ...f.address, postalCode: e.target.value } }))
                  }
                  placeholder="Postal code"
                />
              </div>
              <input
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-white/20"
                value={form.address.country}
                onChange={(e) =>
                  setForm((f) => ({ ...f, address: { ...f.address, country: e.target.value } }))
                }
                placeholder="Country"
              />

              <button className="w-full rounded-2xl bg-white px-4 py-2.5 text-sm font-semibold text-neutral-950 hover:bg-white/90" type="submit">
                Save profile
              </button>
            </form>
          </section>

          <section className="rounded-3xl border border-white/10 bg-white/5 p-5 lg:col-span-2">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-white/90">Order history</div>
                <div className="mt-1 text-xs text-white/60">{totalOrders} orders</div>
              </div>
            </div>

            {orders.length === 0 ? (
              <div className="mt-4 text-sm text-white/60">No orders yet.</div>
            ) : (
              <div className="mt-4 space-y-3">
                {orders.map((o) => (
                  <div key={o._id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-sm font-semibold text-white">
                          Order #{o._id.slice(-6)}
                        </div>
                        <div className="mt-1 text-xs text-white/60">
                          Placed: {new Date(o.createdAt).toLocaleString()}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-semibold text-white">${Number(o.total).toFixed(2)}</div>
                        <div className="mt-1 text-xs text-white/60">
                          Status: <span className="text-white/80">{o.status}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 text-xs text-white/70">
                      {o.items.slice(0, 3).map((it, idx) => (
                        <span key={idx}>
                          {it.name} x{it.quantity}
                          {idx < Math.min(o.items.length, 3) - 1 ? ", " : ""}
                        </span>
                      ))}
                      {o.items.length > 3 ? ` +${o.items.length - 3} more` : ""}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

