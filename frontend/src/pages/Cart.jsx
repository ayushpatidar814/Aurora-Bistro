import React, { useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { removeItem, setQuantity } from "../store/cartSlice";
import { useNavigate } from "react-router-dom";

export default function Cart() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const items = useSelector((s) => s.cart.items);

  const totals = useMemo(() => {
    const subtotal = items.reduce((sum, it) => sum + it.price * it.quantity, 0);
    const deliveryFee = subtotal > 0 ? 5 : 0;
    const tax = Math.round(subtotal * 0.08 * 100) / 100;
    const total = Math.round((subtotal + deliveryFee + tax) * 100) / 100;
    return { subtotal, deliveryFee, tax, total };
  }, [items]);

  return (
    <div className="py-8">
      <h1 className="text-2xl font-semibold text-white">Your cart</h1>

      {items.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-6 text-white/70">
          Cart is empty. Browse the menu to add dishes.
          <button
            className="mt-4 rounded-2xl bg-white px-4 py-2 text-sm font-semibold text-neutral-950 hover:bg-white/90"
            onClick={() => navigate("/menu")}
          >
            Go to menu
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="divide-y divide-white/10 rounded-3xl border border-white/10 bg-white/5">
              {items.map((it) => (
                <div key={it.menuItemId} className="flex gap-4 p-4">
                  <img src={it.imageUrl} alt={it.name} className="h-20 w-20 rounded-xl object-cover" loading="lazy" />
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-semibold text-white">{it.name}</div>
                        <div className="text-sm text-white/60">${Number(it.price).toFixed(2)}</div>
                      </div>
                      <button
                        className="text-sm text-white/60 hover:text-white"
                        type="button"
                        onClick={() => dispatch(removeItem({ menuItemId: it.menuItemId }))}
                      >
                        Remove
                      </button>
                    </div>

                    <div className="mt-3 flex items-center gap-3">
                      <button
                        className="rounded-xl border border-white/10 bg-white/5 px-3 py-1 text-sm text-white/80 hover:bg-white/10"
                        type="button"
                        onClick={() =>
                          dispatch(
                            setQuantity({
                              menuItemId: it.menuItemId,
                              quantity: it.quantity - 1
                            })
                          )
                        }
                      >
                        -
                      </button>
                      <div className="text-sm text-white/80">Qty {it.quantity}</div>
                      <button
                        className="rounded-xl border border-white/10 bg-white/5 px-3 py-1 text-sm text-white/80 hover:bg-white/10"
                        type="button"
                        onClick={() =>
                          dispatch(
                            setQuantity({
                              menuItemId: it.menuItemId,
                              quantity: it.quantity + 1
                            })
                          )
                        }
                      >
                        +
                      </button>
                      <div className="ml-auto text-sm font-semibold text-white">
                        ${(it.price * it.quantity).toFixed(2)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <aside className="rounded-3xl border border-white/10 bg-white/5 p-5">
            <div className="text-sm font-semibold text-white/90">Order summary</div>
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

            <button
              className="mt-5 w-full rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-neutral-950 hover:bg-white/90 disabled:opacity-50"
              type="button"
              onClick={() => navigate("/checkout")}
            >
              Proceed to checkout
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}

