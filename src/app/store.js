import { configureStore } from "@reduxjs/toolkit";
import productStoreReducer from "../features/catalog/productStoreSlice";

const store = configureStore({
  reducer: {
    productStore: productStoreReducer,
  },
});

export default store;
