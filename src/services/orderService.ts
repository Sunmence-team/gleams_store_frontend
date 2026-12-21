import api from "../helpers/api";

export interface OrderProduct {
  item_price: string;
  product_name: string;
  quantity: number;
}

export interface Order {
  order_id: string;
  items: OrderProduct[];
  total_amount: string;
  discount: string;
  created_at: string;
  sold_by: string;
}

export interface OrdersPagination {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface AllOrdersData {
  message: string;
  orders: Order[];
  pagination: OrdersPagination;
}

export interface CreateOrderPayload {
  items: Array<{
    product_id: number;
    quantity: number;
  }>;
  coupon_code: string | null;
}

export interface CreateOrderResponse {
  message?: string;
  order: Order;
  order_id: string;
  discount?: number | string | null;
  total_amount?: number | string | null;
}

export const createOrder = async (
  payload: CreateOrderPayload,
): Promise<CreateOrderResponse> => {
  const { data } = await api.post<CreateOrderResponse>("/api/order", payload);
  return data;
};

export const getOrders = async (
  month: string,
  year: string,
  page: number,
  perPage: number,
): Promise<AllOrdersData> => {
  const endpoint =
    month && year
      ? `/api/orders/month/${month}/${year}`
      : "/api/allorder";

  const { data } = await api.get<AllOrdersData>(endpoint, {
    params: { page, per_page: perPage },
  });
  return data;
};
