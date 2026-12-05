import { useDispatch, useSelector } from "react-redux";
import useProductStoreActions from "./useProductStoreActions";

const useProductStoreContext = () => {
  const dispatch = useDispatch();
  const productStore = useSelector((state) => state.productStore);

  return {
    ...productStore,
    ...useProductStoreActions({ ...productStore, dispatch }),
  };
};

export default useProductStoreContext;
