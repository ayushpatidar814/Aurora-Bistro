import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { api } from "../../api/http";

export default function AdminPage() {
  const user = useSelector((s) => s.auth.user);
  const role = user?.role;
  const isAdmin = role === "admin";

  const [menuItems, setMenuItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    imageUrl: "",
    category: "main",
    isAvailable: true
  });
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    if (!isAdmin) return;
    let mounted = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const [menuRes, ordersRes] = await Promise.all([
          api.get("/menu", { params: { limit: 50, page: 1 } }),
          api.get("/admin/orders")
        ]);
        if (!mounted) return;
        setMenuItems(menuRes.data?.data?.items || []);
        setOrders(ordersRes.data?.data || []);
      } catch (e) {
        if (mounted) setError(e?.response?.data?.error?.message || "Admin load failed");
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [isAdmin]);

  async function saveMenu(e) {
    e.preventDefault();
    setError("");
    const payload = {
      ...form,
      price: Number(form.price),
      isAvailable: Boolean(form.isAvailable)
    };
    try {
      if (editId) {
        await api.put(`/menu/${editId}`, payload);
      } else {
        await api.post("/menu", payload);
      }
      const res = await api.get("/menu", { params: { limit: 50, page: 1 } });
      setMenuItems(res.data?.data?.items || []);
      setEditId(null);
      setForm({ name: "", description: "", price: "", imageUrl: "", category: "main", isAvailable: true });
    } catch (e) {
      setError(e?.response?.data?.error?.message || "Save failed");
    }
  }

  async function removeMenu(id) {
    setError("");
    try {
      await api.delete(`/menu/${id}`);
      const res = await api.get("/menu", { params: { limit: 50, page: 1 } });
      setMenuItems(res.data?.data?.items || []);
    } catch (e) {
      setError(e?.response?.data?.error?.message || "Delete failed");
    }
  }

  if (!isAdmin) {
    return (
      <div className="py-10">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 text-white/70">
          Admin access required.
        </div>
      </div>
    );
  }

  return (
    <div className="py-8">
      <h1 className="text-2xl font-semibold text-white">Admin Panel</h1>
      {loading ? <div className="mt-6 animate-pulse rounded-3xl bg-white/5 h-32" /> : null}
      {error ? (
        <div className="mt-4 rounded-2xl border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-200">
          {error}
        </div>
      ) : null}

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-white/10 bg-white/5 p-5">
          <div className="text-sm font-semibold text-white/90">Menu management</div>

          <form className="mt-4 space-y-3" onSubmit={saveMenu}>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-white/20"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Name"
                required
              />
              <select
                className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-white/20"
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              >
                <option value="starters">Starters</option>
                <option value="main">Main Course</option>
                <option value="desserts">Desserts</option>
              </select>
              <input
                className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-white/20 sm:col-span-2"
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="Description"
                required
              />
              <input
                className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-white/20"
                value={form.price}
                onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                placeholder="Price"
                required
              />
              <input
                className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-white/20"
                value={form.imageUrl}
                onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))}
                placeholder="Image URL"
                required
              />
              <label className="flex items-center gap-2 sm:col-span-2 text-sm text-white/70">
                <input
                  type="checkbox"
                  checked={form.isAvailable}
                  onChange={(e) => setForm((f) => ({ ...f, isAvailable: e.target.checked }))}
                />
                Available
              </label>
            </div>

            <button
              type="submit"
              className="w-full rounded-2xl bg-white px-4 py-2.5 text-sm font-semibold text-neutral-950 hover:bg-white/90"
            >
              {editId ? "Update item" : "Create item"}
            </button>
          </form>

          <div className="mt-5 space-y-3">
            {menuItems.map((mi) => (
              <div key={mi._id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-white">{mi.name}</div>
                    <div className="mt-1 text-xs text-white/60">
                      ${Number(mi.price).toFixed(2)} · {mi.category}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      className="rounded-xl border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/80 hover:bg-white/10"
                      onClick={() => {
                        setEditId(mi._id);
                        setForm({
                          name: mi.name,
                          description: mi.description,
                          price: String(mi.price),
                          imageUrl: mi.imageUrl,
                          category: mi.category,
                          isAvailable: Boolean(mi.isAvailable)
                        });
                      }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="rounded-xl border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/80 hover:bg-white/10"
                      onClick={() => removeMenu(mi._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {menuItems.length === 0 ? (
              <div className="text-sm text-white/60">No menu items yet.</div>
            ) : null}
          </div>
        </section>

        <section className="rounded-3xl border border-white/10 bg-white/5 p-5">
          <div className="text-sm font-semibold text-white/90">Orders</div>
          <div className="mt-1 text-xs text-white/60">{orders.length} total</div>
          <div className="mt-4 space-y-3">
            {orders.slice(0, 25).map((o) => (
              <div key={o._id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-white">
                      #{o._id.slice(-6)}
                    </div>
                    <div className="mt-1 text-xs text-white/60">
                      {new Date(o.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold text-white">${Number(o.total).toFixed(2)}</div>
                    <div className="mt-1 text-xs text-white/60">Status: {o.status}</div>
                  </div>
                </div>
                <div className="mt-2 text-xs text-white/70">
                  Items: {o.items.map((it) => `${it.name} x${it.quantity}`).slice(0, 3).join(", ")}
                  {o.items.length > 3 ? ` +${o.items.length - 3} more` : ""}
                </div>
              </div>
            ))}
            {orders.length === 0 ? (
              <div className="text-sm text-white/60">No orders found.</div>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}

