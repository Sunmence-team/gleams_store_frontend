import api from "../helpers/api";

export interface StatsOverview {
  total_sales_amount?: number;
  total_orders?: number;
  total_items_sold?: number;
  average_order_value?: number;
  total_discount_given?: number;
  gross_before_discount?: number;
  orders_with_coupon?: number;
  largest_order?: number;
}

export interface StatsPeriod {
  from?: string;
  to?: string;
  number_of_sales?: number;
  total_sales_amount?: number;
  items_sold?: number;
  average_order_value?: number;
  discount_given?: number;
  coupons_used?: number;
}

export interface SalesDay {
  date: string;
  day: string;
  orders: number;
  amount: number;
}

export interface TopProduct {
  product_id: number;
  product_name: string;
  quantity_sold: number;
  revenue: number;
}

export interface RecentOrder {
  order_id: string;
  sold_by?: string;
  items_count: number;
  coupon_code?: string | null;
  discount: number;
  total_amount: number;
  created_at: string;
}

export interface SalesRepStats {
  id: number;
  name: string;
  username: string;
  total_orders: number;
  total_sales: number;
  discount_given: number;
  orders_today: number;
  sales_today: number;
}

export interface StatsResponse {
  message?: string;
  view?: string;
  generated_at?: string;
  overview?: StatsOverview;
  today?: StatsPeriod;
  yesterday?: StatsPeriod;
  this_week?: StatsPeriod;
  this_month?: StatsPeriod;
  this_year?: StatsPeriod;
  sales_last_7_days?: SalesDay[];
  top_products?: TopProduct[];
  recent_orders?: RecentOrder[];
  sales_reps?: {
    total_sales_reps?: number;
    top_sales_rep?: SalesRepStats | null;
    leaderboard?: SalesRepStats[];
  };
  inventory?: {
    total_products?: number;
    out_of_stock?: number;
    low_stock_count?: number;
    units_in_stock?: number;
    stock_value?: number;
  };
}

export const getStats = async (): Promise<StatsResponse> => {
  const { data } = await api.get<StatsResponse>("/api/stats");
  return data;
};
