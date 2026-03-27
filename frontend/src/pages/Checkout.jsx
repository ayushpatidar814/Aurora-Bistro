import React, { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { api } from "../api/http";
import { clearCart } from "../store/cartSlice";

export default function Checkout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const cartItems = useSelector((s) => s.cart.items);

  const totals = useMemo(() => {
    const subtotal = cartItems.reduce((sum, it) => sum + it.price * it.quantity, 0);
    const deliveryFee = subtotal > 0 ? 5 : 0;
    const tax = Math.round(subtotal * 0.08 * 100) / 100;
    const total = Math.round((subtotal + deliveryFee + tax) * 100) / 100;
    return { subtotal, deliveryFee, tax, total };
  }, [cartItems]);

  const [paymentMethod, setPaymentMethod] = useState("card");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [address, setAddress] = useState({
    line1: "",
    line2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "United States"
  });

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      if (cartItems.length === 0) return navigate("/menu");

      const payload = {
        shippingAddress: address,
        payment: { method: paymentMethod, paymentToken: paymentMethod === "card" ? "mock_card" : "" },
        notes: notes || "",
        items: cartItems.map((it) => ({ menuItemId: it.menuItemId, quantity: it.quantity }))
      };

      const res = await api.post("/orders", payload);
      dispatch(clearCart());
      navigate("/dashboard?order=placed");
      return res;
    } catch (err) {
      setError(err?.response?.data?.error?.message || "Failed to place order");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="py-8">
      <h1 className="text-2xl font-semibold text-white">Checkout</h1>
      <p className="mt-1 text-sm text-white/70">Secure mock checkout (Stripe-ready hook included).</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <form onSubmit={onSubmit} className="rounded-3xl border border-white/10 bg-white/5 p-5 lg:col-span-2">
          <div className="text-sm font-semibold text-white/90">Delivery address</div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <input
              value={address.line1}
              onChange={(e) => setAddress((a) => ({ ...a, line1: e.target.value }))}
              placeholder="Address line 1"
              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-white/20 sm:col-span-2"
            />
            <input
              value={address.line2}
              onChange={(e) => setAddress((a) => ({ ...a, line2: e.target.value }))}
              placeholder="Address line 2 (optional)"
              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-white/20 sm:col-span-2"
            />
            <input
              value={address.city}
              onChange={(e) => setAddress((a) => ({ ...a, city: e.target.value }))}
              placeholder="City"
              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-white/20"
            />
            <input
              value={address.state}
              onChange={(e) => setAddress((a) => ({ ...a, state: e.target.value }))}
              placeholder="State (optional)"
              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-white/20"
            />
            <input
              value={address.postalCode}
              onChange={(e) => setAddress((a) => ({ ...a, postalCode: e.target.value }))}
              placeholder="Postal code"
              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-white/20"
            />
            <input
              value={address.country}
              onChange={(e) => setAddress((a) => ({ ...a, country: e.target.value }))}
              placeholder="Country"
              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-white/20"
            />
          </div>

          <div className="mt-6 text-sm font-semibold text-white/90">Payment</div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setPaymentMethod("card")}
              className={`rounded-2xl border px-4 py-3 text-sm font-semibold transition ${
                paymentMethod === "card"
                  ? "border-white/20 bg-white/10 text-white"
                  : "border-white/10 bg-white/5 text-white/70 hover:bg-white/10"
              }`}
            >
              Card (mock)
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod("cod")}
              className={`rounded-2xl border px-4 py-3 text-sm font-semibold transition ${
                paymentMethod === "cod"
                  ? "border-white/20 bg-white/10 text-white"
                  : "border-white/10 bg-white/5 text-white/70 hover:bg-white/10"
              }`}
            >
              Cash on delivery
            </button>
          </div>

          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Order notes (optional)"
            className="mt-4 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-white/20"
            rows={3}
          />

          {error ? <div className="mt-4 rounded-2xl border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-200">{error}</div> : null}

          <button
            disabled={loading}
            className="mt-5 w-full rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-neutral-950 hover:bg-white/90 disabled:opacity-50"
            type="submit"
          >
            {loading ? "Placing order..." : `Pay $${totals.total.toFixed(2)}`}
          </button>
        </form>

        <aside className="rounded-3xl border border-white/10 bg-white/5 p-5">
          <div className="text-sm font-semibold text-white/90">Summary</div>
          <div className="mt-3 space-y-2 text-sm text-white/70">
            <div className="flex items-center justify-between">
              <span>Subtotal</span>
              <span>${totals.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Delivery</span>
              <span>${totals.deliveryFee.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Tax</span>
              <span>${totals.tax.toFixed(2)}</span>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
              <span className="text-white/90">Total</span>
              <span className="text-base font-semibold text-white">${totals.total.toFixed(2)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

