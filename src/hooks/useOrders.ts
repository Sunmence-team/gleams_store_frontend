import { useQuery } from "@tanstack/react-query";
import { getOrders, type OrderParams } from "../services/orderService";

export const useOrders = (
  query: OrderParams
) =>
  useQuery({
    queryKey: ["orders", "all", { ...query }],
    queryFn: () => getOrders(query),
  });
