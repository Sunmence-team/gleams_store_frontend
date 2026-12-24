import api from "../helpers/api";

export interface OrderProduct {
  item_price: string;
  product_name: string;
  quantity: number;
}

export interface OrderParams {
  search?: string;
  month?: string;
  year?: string;
  page: number;
  per_page: number;
}

export interface Order {
  order_id: string;
  items: OrderProduct[];
  total_amount: string;
  discount: string;
  created_at: string;
  sold_by: string;
  sold_by_username?: string;
  subtotal?: string;
  coupon_code?: string | null;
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

export interface OrderPreviewItem {
  product_name: string;
  item_price: string;
  quantity: number;
  line_total: number;
}

export interface OrderPreviewResponse {
  message: string;
  items: OrderPreviewItem[];
  subtotal: number;
  coupon_code: string | null;
  discount: string;
  total_amount: number;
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

export const previewOrder = async (
  payload: CreateOrderPayload,
): Promise<OrderPreviewResponse> => {
  const { data } = await api.post<OrderPreviewResponse>(
    "/api/orders/preview",
    payload,
  );
  return data;
};

export const getOrders = async (query: OrderParams): Promise<AllOrdersData> => {
  const params: OrderParams = {
    page: query.page,
    per_page: query.per_page,
  }
  if (query?.search) {
    params.search = query.search;
  }
  const endpoint =
    query?.month && query?.year
      ? `/api/orders/month/${query.month}/${query.year}`
      : `/api/allorder`;

  const { data } = await api.get<AllOrdersData>(endpoint, {
    params: params,
  });
  return data;
};
