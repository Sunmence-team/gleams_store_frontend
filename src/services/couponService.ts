import api from "../helpers/api";

export interface Coupon {
  id: number;
  code: string;
  amount: string;
  is_used: boolean;
  used_by: string | null;
  used_on_order: string | null;
  used_at: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

interface CouponsResponse {
  coupons: Coupon[];
}

interface CouponMutationResponse {
  message?: string;
}

export const getCoupons = async (): Promise<Coupon[]> => {
  const { data } = await api.get<CouponsResponse>("/api/coupons");
  return data.coupons;
};

export const createCoupon = async (
  amount: number,
): Promise<CouponMutationResponse> => {
  const { data } = await api.post<CouponMutationResponse>("/api/coupons", {
    amount: String(amount),
  });
  return data;
};

export const deleteCoupon = async (id: number): Promise<void> => {
  await api.delete(`/api/coupons/${id}`);
};
