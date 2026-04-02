import React, { useMemo, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  loadCart,
  removeItemBackend,
  updateItemBackend,
  setQuantityLocal
} from "../store/cartSlice";
import { useNavigate } from "react-router-dom";

export default function Cart() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { items, loading } = useSelector((s) => s.cart);
  const user = useSelector((s) => s.auth.user);

  useEffect(() => {
    if (user) {
      dispatch(loadCart());
    }
  }, [dispatch, user]);

  const totals = useMemo(() => {
    const subtotal = items.reduce((sum, it) => sum + it.price * it.quantity, 0);
    const deliveryFee = subtotal > 0 ? 5 : 0;
    const tax = Math.round(subtotal * 0.08 * 100) / 100;
    const total = Math.round((subtotal + deliveryFee + tax) * 100) / 100;
    return { subtotal, deliveryFee, tax, total };
  }, [items]);

  if (loading) return <div className="text-black dark:text-white">Loading cart...</div>;

  return (
    <div className="py-8 text-black dark:text-white">
      <h1 className="text-2xl font-semibold text-black dark:text-white">Your cart</h1>

      {items.length === 0 ? (
        <div className="mt-6 text-gray-600 dark:text-white/70">
          Cart is empty.
          <button
            className="mx-4 bg-black text-white px-4 py-2 rounded dark:bg-white dark:text-black"
            onClick={() => navigate("/menu")}
          >
            Go to menu
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            {items.map((it) => (
              <div key={it.menuItemId} className="flex gap-4 p-4 border-b border-gray-200 dark:border-white/10">
                <img
                  src={it.imageUrl}
                  className="h-20 w-20 rounded object-cover"
                />

                <div className="flex-1">
                  <div className="flex justify-between">
                    <div>
                      <div className="text-black dark:text-white">{it.name}</div>
                      <div className="text-gray-500 text-sm dark:text-gray-400">
                        ${it.price}
                      </div>
                    </div>

                    <button
                      onClick={() =>
                        dispatch(removeItemBackend({ menuItemId: it.menuItemId }))
                      }
                      className="text-gray-500 dark:text-red-400"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="mt-3 flex items-center gap-3">
                    {/* DECREMENT */}
                    <button
                      className="border-b border-gray-200 dark:border-white/10"
                      disabled={it.quantity <= 1}
                      onClick={() => {
                        const newQty = it.quantity - 1;

                        dispatch(
                          setQuantityLocal({
                            menuItemId: it.menuItemId,
                            quantity: newQty
                          })
                        );

                        dispatch(
                          updateItemBackend({
                            menuItemId: it.menuItemId,
                            quantity: newQty
                          })
                        );
                      }}
                    >
                      -
                    </button>

                    <span className="text-black dark:text-white">Qty {it.quantity}</span>

                    {/* INCREMENT */}
                    <button
                      className="px-2 py-1 border border-gray-300 dark:border-white/20"
                      onClick={() => {
                        const newQty = it.quantity + 1;

                        dispatch(
                          setQuantityLocal({
                            menuItemId: it.menuItemId,
                            quantity: newQty
                          })
                        );

                        dispatch(
                          updateItemBackend({
                            menuItemId: it.menuItemId,
                            quantity: newQty
                          })
                        );
                      }}
                    >
                      +
                    </button>

                    <span className="ml-auto text-black dark:text-white">
                      ${(it.price * it.quantity).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="p-5 bg-gray-100 rounded dark:bg-white/5">
            <div>Subtotal: ${totals.subtotal.toFixed(2)}</div>
            <div>Delivery: ${totals.deliveryFee.toFixed(2)}</div>
            <div>Tax: ${totals.tax.toFixed(2)}</div>
            <div>Total: ${totals.total.toFixed(2)}</div>

            <button
              onClick={() => navigate("/checkout")}
              className="mt-4 bg-black dark:bg-white text-white dark:text-black px-4 py-2 rounded w-full"
            >
              Checkout
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}