import { createSlice } from "@reduxjs/toolkit";
import { readSavedOrders } from "./hooks/productStoreStorage";

const initialState = () => {
  const savedOrders = readSavedOrders();

  return {
    products: [],
    wishlist: [],
    wishlistError: "",
    cart: [],
    cartlistError: "",
    orders: savedOrders.orders,
    ordersError: savedOrders.error,
    loading: true,
    error: "",
    toastMessage: "",
  };
};

const productStoreSlice = createSlice({
  name: "productStore",
  initialState,
  reducers: {
    hydrateUserData(state, action) {
      state.wishlist = action.payload.wishlist;
      state.wishlistError = action.payload.wishlistError;
      state.cart = action.payload.cart;
      state.cartlistError = action.payload.cartlistError;
    },
    setProducts(state, action) {
      state.products = action.payload;
    },
    setWishlist(state, action) {
      state.wishlist = action.payload;
    },
    setWishlistError(state, action) {
      state.wishlistError = action.payload;
    },
    setCart(state, action) {
      state.cart = action.payload;
    },
    setCartlistError(state, action) {
      state.cartlistError = action.payload;
    },
    setOrders(state, action) {
      state.orders = action.payload;
    },
    setOrdersError(state, action) {
      state.ordersError = action.payload;
    },
    setLoading(state, action) {
      state.loading = action.payload;
    },
    setError(state, action) {
      state.error = action.payload;
    },
    setToastMessage(state, action) {
      state.toastMessage = action.payload;
    },
  },
});

export const {
  hydrateUserData,
  setProducts,
  setWishlist,
  setWishlistError,
  setCart,
  setCartlistError,
  setOrders,
  setOrdersError,
  setLoading,
  setError,
  setToastMessage,
} = productStoreSlice.actions;

export default productStoreSlice.reducer;
