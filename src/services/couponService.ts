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

interface SingleCouponResponse {
  coupon?: Coupon;
}

interface CouponMutationResponse {
  message?: string;
  coupon?: Coupon;
}

export const getCoupons = async (search = ""): Promise<Coupon[]> => {
  const trimmed = search.trim();
  const { data } = await api.get<CouponsResponse>("/api/coupons", {
    params: trimmed ? { search: trimmed } : undefined,
  });
  return data.coupons;
};

export const getCouponById = async (id: number): Promise<Coupon> => {
  const { data } = await api.get<SingleCouponResponse | Coupon>(
    `/api/coupons/${id}`,
  );
  if ("coupon" in data && data.coupon) {
    return data.coupon;
  }
  return data as Coupon;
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
