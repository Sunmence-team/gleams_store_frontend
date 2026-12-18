import { useQuery } from "@tanstack/react-query";
import { getOrders } from "../services/orderService";

export const useOrders = (
  month: string,
  year: string,
  page: number,
  perPage: number,
) =>
  useQuery({
    queryKey: ["orders", "all", month, year, page, perPage],
    queryFn: () => getOrders(month, year, page, perPage),
  });
