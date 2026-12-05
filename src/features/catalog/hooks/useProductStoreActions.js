import { ORDERS_STORAGE_KEY, PRODUCTS_STORAGE_KEY } from "./productStoreStorage";
import {
  setCart,
  setOrders,
  setOrdersError,
  setProducts,
  setToastMessage,
  setWishlist,
} from "../productStoreSlice";

const useProductStoreActions = ({
  dispatch,
  products,
  wishlist,
  cart,
  orders,
  ordersError,
}) => {
  const saveProducts = (nextProducts) => {
    localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(nextProducts));
    dispatch(setProducts(nextProducts));
  };

  const addProduct = (productData) => {
    const nextId =
      products.reduce(
        (largestId, product) => Math.max(largestId, product.id),
        0,
      ) + 1;
    const newProduct = { ...productData, id: nextId };
    saveProducts([...products, newProduct]);
    dispatch(setToastMessage(`${newProduct.title} added to products`));
    return newProduct;
  };

  const updateProduct = (productId, productData) => {
    const existingProduct = products.find(
      (product) => product.id === productId,
    );
    if (!existingProduct) {
      throw new Error("Product no longer exists.");
    }

    const updatedProduct = {
      ...existingProduct,
      ...productData,
      id: productId,
    };
    saveProducts(
      products.map((product) =>
        product.id === productId ? updatedProduct : product,
      ),
    );
    dispatch(
      setWishlist(
        wishlist.map((item) =>
          item.id === productId ? { ...item, ...updatedProduct } : item,
        ),
      ),
    );
    dispatch(
      setCart(
        cart.map((item) =>
          item.id === productId ? { ...item, ...updatedProduct } : item,
        ),
      ),
    );
    dispatch(setToastMessage(`${updatedProduct.title} updated`));
    return updatedProduct;
  };

  const deleteProduct = (productId) => {
    const productToDelete = products.find(
      (product) => product.id === productId,
    );
    if (!productToDelete) {
      throw new Error("Product no longer exists.");
    }

    saveProducts(products.filter((product) => product.id !== productId));
    dispatch(setWishlist(wishlist.filter((item) => item.id !== productId)));
    dispatch(setCart(cart.filter((item) => item.id !== productId)));
    dispatch(setToastMessage(`${productToDelete.title} deleted`));
  };

  const toggleWishlist = (product) => {
    const isWishlisted = wishlist.some((item) => item.id === product.id);

    dispatch(
      setWishlist(
        isWishlisted
          ? wishlist.filter((item) => item.id !== product.id)
          : [...wishlist, product],
      ),
    );

    dispatch(
      setToastMessage(
        `${product.title} ${isWishlisted ? "removed from" : "added to"} wishlist`,
      ),
    );
  };

  const addToCart = (product) => {
    const alreadyInCart = cart.some((item) => item.id === product.id);

    const existingItem = cart.find((item) => item.id === product.id);
    dispatch(
      setCart(
        existingItem
          ? cart.map((item) =>
              item.id === product.id
                ? { ...item, quantity: (item.quantity || 1) + 1 }
                : item,
            )
          : [...cart, { ...product, quantity: 1 }],
      ),
    );

    if (!alreadyInCart) {
      dispatch(setToastMessage(`${product.title} added to cart`));
    }
  };

  const incrementCartQuantity = (product) => {
    dispatch(
      setCart(
        cart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: (item.quantity || 1) + 1 }
            : item,
        ),
      ),
    );
  };

  const removeFromCart = (product) => {
    const alreadyInCart = cart.some((item) => item.id === product.id);
    if (alreadyInCart) {
      dispatch(setCart(cart.filter((item) => item.id !== product.id)));
    }

    if (alreadyInCart) {
      dispatch(setToastMessage(`${product.title} removed from cart`));
    }
  };

  const decrementCartQuantity = (product) => {
    const item = cart.find((cartItem) => cartItem.id === product.id);
    if (!item) {
      return;
    }

    const quantity = item.quantity || 1;
    if (quantity <= 1) {
      removeFromCart(product);
      return;
    }

    dispatch(
      setCart(
        cart.map((cartItem) =>
          cartItem.id === product.id
            ? { ...cartItem, quantity: quantity - 1 }
            : cartItem,
        ),
      ),
    );
  };

  const placeOrder = ({ customer, shippingAddress, paymentMethod }) => {
    if (ordersError) {
      throw new Error(
        `Cannot place an order because saved orders could not be loaded: ${ordersError}`,
      );
    }
    if (cart.length === 0) {
      throw new Error("Your cart is empty.");
    }

    const items = cart.map((product) => {
      const quantity = product.quantity || 1;
      const unitPrice =
        Math.round(
          product.price * (1 - (product.discountPercentage || 0) / 100) * 100,
        ) / 100;

      return {
        productId: product.id,
        title: product.title,
        image: product.images?.[0] || product.thumbnail || "",
        quantity,
        unitPrice,
        lineTotal: Math.round(unitPrice * quantity * 100) / 100,
      };
    });
    const total =
      Math.round(items.reduce((sum, item) => sum + item.lineTotal, 0) * 100) /
      100;
    const order = {
      id: `ORD-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      userId: customer.id,
      customer: {
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
      },
      shippingAddress: { ...shippingAddress },
      paymentMethod,
      items,
      subtotal: total,
      shipping: 0,
      total,
      status: "Placed",
      placedAt: new Date().toISOString(),
    };
    const nextOrders = [order, ...orders];

    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(nextOrders));
    dispatch(setOrders(nextOrders));
    dispatch(setOrdersError(""));
    dispatch(setCart([]));
    dispatch(setToastMessage(`Order ${order.id} placed`));
    return order;
  };

  return {
    toggleWishlist,
    addToCart,
    removeFromCart,
    incrementCartQuantity,
    decrementCartQuantity,
    placeOrder,
    addProduct,
    updateProduct,
    deleteProduct,
  };
};

export default useProductStoreActions;
