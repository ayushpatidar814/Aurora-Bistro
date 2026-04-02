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
    country: "India"
  });

  const validate = () => {
    if (cartItems.length === 0) return "Cart is empty";

    if (!address.line1.trim()) return "Address line 1 is required";
    if (!address.city.trim()) return "City is required";
    if (!address.postalCode.trim()) return "Postal code is required";

    // Indian PIN code validation (6 digits)
    if (!/^\d{6}$/.test(address.postalCode)) {
      return "Invalid postal code";
    }

    return null;
  };

  async function onSubmit(e) {
    e.preventDefault();

    if (loading) return; // prevent double click

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const payload = {
        shippingAddress: address,
        payment: {
          method: paymentMethod,
          paymentToken: paymentMethod === "card" ? "mock_card" : "cod"
        },
        notes: notes?.trim() || "",
        items: cartItems.map((it) => ({
          menuItemId: it.menuItemId,
          quantity: it.quantity
        }))
      };
      const me = await new Promise( api.get("/users/me"))
      const meRes = await me.data?.data;

      setAddress({
        line1: meRes.line1 || "",
        line2: meRes.line2 || "",
        city: meRes.city || "",
        state: meRes.state || "",
        postalCode: meRes.postalCode || "",
        country: meRes.country || "India"
      })
      
      await Promise.all([
        api.post("/orders", payload),
        api.put("/users/me", {address})
      ]);

      dispatch(clearCart());
      navigate("/dashboard?order=placed");


    } catch (err) {
      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Failed to place order"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="py-8 text-black dark:text-white">
      <h1 className="text-2xl font-semibold text-black dark:text-white">Checkout</h1>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <form
          onSubmit={onSubmit}
          className="rounded-3xl border border-gray-200 bg-white p-5 lg:col-span-2 dark:border-white/10 dark:bg-white/5"
        >
          <div className="text-sm font-semibold text-gray-800 dark:text-white/90">
            Delivery address
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <input
              value={address.line1}
              onChange={(e) =>
                setAddress((a) => ({ ...a, line1: e.target.value }))
              }
              placeholder="Address line 1"
              className="input sm:col-span-2"
            />
            <input
              value={address.line2}
              onChange={(e) =>
                setAddress((a) => ({ ...a, line2: e.target.value }))
              }
              placeholder="Address line 2 (optional)"
              className="input sm:col-span-2"
            />
            <input
              value={address.city}
              onChange={(e) =>
                setAddress((a) => ({ ...a, city: e.target.value }))
              }
              placeholder="City"
              className="input"
            />
            <input
              value={address.state}
              onChange={(e) =>
                setAddress((a) => ({ ...a, state: e.target.value }))
              }
              placeholder="State"
              className="input"
            />
            <input
              value={address.postalCode}
              onChange={(e) =>
                setAddress((a) => ({ ...a, postalCode: e.target.value }))
              }
              placeholder="Postal code"
              className="input"
            />
            <input
              value={address.country}
              onChange={(e) =>
                setAddress((a) => ({ ...a, country: e.target.value }))
              }
              placeholder="Country"
              className="input"
            />
          </div>

          <div className="mt-6 text-sm font-semibold text-white/90">
            Payment
          </div>

          <div className={`px-4 py-2 rounded-2xl border 
            ${paymentMethod === "card"
              ? "bg-black text-white dark:bg-white dark:text-black"
              : "border-gray-300 text-black dark:border-white/20 dark:text-white"
            }`}>
            <button
              type="button"
              onClick={() => setPaymentMethod("card")}
              className={`btn ${
                paymentMethod === "card" ? "active" : ""
              }`}
            >
              Card
            </button>

            <button
              type="button"
              onClick={() => setPaymentMethod("cod")}
              className={`btn ${
                paymentMethod === "cod" ? "active" : ""
              }`}
            >
              Cash on delivery
            </button>
          </div>

          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Order notes (optional)"
            className="input mt-4"
          />

          {error && (
            <div className="mt-4 text-red-600 dark:text-red-400 text-sm">{error}</div>
          )}

          <button
            disabled={loading}
            className="mt-5 w-full rounded-2xl bg-black px-4 py-3 text-sm font-semibold text-white dark:bg-white dark:text-black disabled:opacity-50"
          >
            {loading ? "Placing order..." : `Pay $${totals.total.toFixed(2)}`}
          </button>
        </form>

        <aside className="rounded-3xl border border-gray-200 bg-gray-100 p-5 dark:border-white/10 dark:bg-white/5">
          <div className="text-sm font-semibold text-white/90">
            Summary
          </div>

          <div className="mt-3 space-y-2 text-sm text-gray-600 dark:text-white/70">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>${totals.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery</span>
              <span>${totals.deliveryFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax</span>
              <span>${totals.tax.toFixed(2)}</span>
            </div>
            <div className="border-t pt-3 flex justify-between text-white">
              <span>Total</span>
              <span>${totals.total.toFixed(2)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}