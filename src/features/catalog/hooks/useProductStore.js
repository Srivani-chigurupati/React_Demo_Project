import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import useAuth from "../../auth/hooks/useAuth";
import getProducts from "../services/ProductService";
import {
  hydrateUserData,
  setCartlistError,
  setError,
  setLoading,
  setProducts,
  setWishlistError,
  setToastMessage,
} from "../productStoreSlice";
import {
  CART_STORAGE_KEY,
  PRODUCTS_STORAGE_KEY,
  WISHLIST_STORAGE_KEY,
  isProductList,
  readSavedCartlist,
  readSavedWishlist,
} from "./productStoreStorage";

export const useProductStore = () => {
  const dispatch = useDispatch();
  const productStore = useSelector((state) => state.productStore);
  const { user } = useAuth();
  const wishlistStorageKey =
    user?.id != null
      ? `${WISHLIST_STORAGE_KEY}-user-${user.id}`
      : null;
  const cartStorageKey =
    user?.id != null ? `${CART_STORAGE_KEY}-user-${user.id}` : null;
  const persistedWishlist = useRef({ storageKey: null, items: null });
  const persistedCartlist = useRef({ storageKey: null, items: null });
  const pendingUserData = useRef(null);

  useEffect(() => {
    if (!productStore.toastMessage) {
      return undefined;
    }

    const timeoutId = setTimeout(() => dispatch(setToastMessage("")), 3000);
    return () => clearTimeout(timeoutId);
  }, [dispatch, productStore.toastMessage]);

  useEffect(() => {
    if (
      !wishlistStorageKey ||
      persistedWishlist.current.storageKey !== wishlistStorageKey
    ) {
      return;
    }

    const pending = pendingUserData.current;
    if (pending && pending.wishlistStorageKey === wishlistStorageKey) {
      if (
        pending.wishlist !== productStore.wishlist ||
        pending.cart !== productStore.cart
      ) {
        return;
      }
      pendingUserData.current = null;
    }

    if (persistedWishlist.current.items === productStore.wishlist) {
      return;
    }

    try {
      localStorage.setItem(
        wishlistStorageKey,
        JSON.stringify(productStore.wishlist),
      );
      persistedWishlist.current = {
        storageKey: wishlistStorageKey,
        items: productStore.wishlist,
      };
      dispatch(setWishlistError(""));
    } catch (err) {
      dispatch(
        setWishlistError(
          err instanceof Error ? err.message : "Could not save wishlist.",
        ),
      );
    }
  }, [
    dispatch,
    productStore.cart,
    productStore.wishlist,
    wishlistStorageKey,
  ]);

  useEffect(() => {
    if (
      !cartStorageKey ||
      persistedCartlist.current.storageKey !== cartStorageKey
    ) {
      return;
    }

    const pending = pendingUserData.current;
    if (pending && pending.cartStorageKey === cartStorageKey) {
      if (
        pending.wishlist !== productStore.wishlist ||
        pending.cart !== productStore.cart
      ) {
        return;
      }
      pendingUserData.current = null;
    }

    if (persistedCartlist.current.items === productStore.cart) {
      return;
    }

    try {
      localStorage.setItem(cartStorageKey, JSON.stringify(productStore.cart));
      persistedCartlist.current = {
        storageKey: cartStorageKey,
        items: productStore.cart,
      };
      dispatch(setCartlistError(""));
    } catch (err) {
      dispatch(
        setCartlistError(
          err instanceof Error ? err.message : "Could not save cartlist.",
        ),
      );
    }
  }, [
    cartStorageKey,
    dispatch,
    productStore.cart,
    productStore.wishlist,
  ]);

  useEffect(() => {
    const savedWishlist = readSavedWishlist(wishlistStorageKey);
    const savedCartlist = readSavedCartlist(cartStorageKey);

    persistedWishlist.current = {
      storageKey: wishlistStorageKey,
      items: savedWishlist.wishlist,
    };
    persistedCartlist.current = {
      storageKey: cartStorageKey,
      items: savedCartlist.cartlist,
    };
    pendingUserData.current = {
      wishlistStorageKey,
      cartStorageKey,
      wishlist: savedWishlist.wishlist,
      cart: savedCartlist.cartlist,
    };
    dispatch(
      hydrateUserData({
        wishlist: savedWishlist.wishlist,
        wishlistError: savedWishlist.error,
        cart: savedCartlist.cartlist,
        cartlistError: savedCartlist.error,
      }),
    );
  }, [cartStorageKey, dispatch, wishlistStorageKey]);

  useEffect(() => {
    const controller = new AbortController();

    const loadProducts = async () => {
      try {
        const savedProducts = localStorage.getItem(PRODUCTS_STORAGE_KEY);
        if (savedProducts !== null) {
          const parsedProducts = JSON.parse(savedProducts);
          if (!isProductList(parsedProducts)) {
            throw new Error("Saved products data is invalid.");
          }
          dispatch(setProducts(parsedProducts));
          return;
        }

        const loadedProducts = await getProducts(controller.signal);
        dispatch(setProducts(loadedProducts));
      } catch (err) {
        if (!controller.signal.aborted) {
          dispatch(
            setError(
              err instanceof Error ? err.message : "Could not load products",
            ),
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          dispatch(setLoading(false));
        }
      }
    };

    loadProducts();
    return () => controller.abort();
  }, [dispatch]);

  return productStore;
};
