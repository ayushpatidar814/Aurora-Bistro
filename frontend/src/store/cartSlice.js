import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../api/http";

const initialState = {
  items: [],
  loading: false,
  error: null
};

// ---------------- THUNKS ----------------

// LOAD CART
export const loadCart = createAsyncThunk(
  "cart/load",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/cart");
      return res.data.data.items;
    } catch (err) {
      return rejectWithValue(err.response?.data || "Failed to load cart");
    }
  }
);

// ADD ITEM
export const addItemBackend = createAsyncThunk(
  "cart/addBackend",
  async (item, { rejectWithValue }) => {
    try {
      const res = await api.post("/cart/add", { item });
      return res.data.data.items;
    } catch (err) {
      return rejectWithValue(err.response?.data || "Failed to add item");
    }
  }
);

// UPDATE ITEM
export const updateItemBackend = createAsyncThunk(
  "cart/updateBackend",
  async (data, { rejectWithValue }) => {
    try {
      const res = await api.put("/cart/update", data);
      return res.data.data.items;
    } catch (err) {
      return rejectWithValue(err.response?.data || "Failed to update item");
    }
  }
);

// REMOVE ITEM
export const removeItemBackend = createAsyncThunk(
  "cart/removeBackend",
  async (data, { rejectWithValue }) => {
    try {
      const res = await api.delete("/cart/remove", { data });
      return res.data.data.items;
    } catch (err) {
      return rejectWithValue(err.response?.data || "Failed to remove item");
    }
  }
);

// ---------------- SLICE ----------------

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    // ⚡ Instant UI update (Optimistic)
    setQuantityLocal: (state, action) => {
      const { menuItemId, quantity } = action.payload;

      if (quantity <= 0) {
        state.items = state.items.filter(i => i.menuItemId !== menuItemId);
      } else {
        state.items = state.items.map(i =>
          i.menuItemId === menuItemId ? { ...i, quantity } : i
        );
      }
    },
    
    clearCart: (state) => {
      state.items = [];
    }
  },
  extraReducers: (builder) => {
    builder
      // LOAD
      .addCase(loadCart.pending, (state) => {
        state.loading = true;
      })
      .addCase(loadCart.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(loadCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ADD
      .addCase(addItemBackend.fulfilled, (state, action) => {
        state.items = action.payload;
      })

      // UPDATE
      .addCase(updateItemBackend.fulfilled, (state, action) => {
        state.items = action.payload;
      })

      // REMOVE
      .addCase(removeItemBackend.fulfilled, (state, action) => {
        state.items = action.payload;
      });
  }
});

export const { setQuantityLocal, clearCart } = cartSlice.actions;
export default cartSlice.reducer;