import { useProductStore } from "../hooks/useProductStore";
import Toaster from "../../../shared/components/Toaster";

export const ProductStoreProvider = ({ children }) => {
  const productStore = useProductStore();

  return (
    <>
      <Toaster message={productStore.toastMessage} />
      {children}
    </>
  );
};
