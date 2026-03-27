import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  items: [],
  lastUpdatedAt: Date.now()
};

function upsertItem(items, incoming) {
  const idx = items.findIndex((i) => i.menuItemId === incoming.menuItemId);
  if (idx === -1) return [...items, incoming];
  const copy = [...items];
  copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + incoming.quantity };
  return copy;
}

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addItem: (state, action) => {
      state.items = upsertItem(state.items, action.payload);
      state.lastUpdatedAt = Date.now();
    },
    removeItem: (state, action) => {
      state.items = state.items.filter((i) => i.menuItemId !== action.payload.menuItemId);
      state.lastUpdatedAt = Date.now();
    },
    setQuantity: (state, action) => {
      const { menuItemId, quantity } = action.payload;
      if (quantity <= 0) {
        state.items = state.items.filter((i) => i.menuItemId !== menuItemId);
      } else {
        state.items = state.items.map((i) =>
          i.menuItemId === menuItemId ? { ...i, quantity } : i
        );
      }
      state.lastUpdatedAt = Date.now();
    },
    clearCart: (state) => {
      state.items = [];
      state.lastUpdatedAt = Date.now();
    }
  }
});

export const { addItem, removeItem, setQuantity, clearCart } = cartSlice.actions;
export default cartSlice.reducer;

