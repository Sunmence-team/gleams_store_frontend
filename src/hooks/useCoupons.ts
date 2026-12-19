import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createCoupon,
  deleteCoupon,
  getCouponById,
  getCoupons,
} from "../services/couponService";

export const useCoupons = (search = "") =>
  useQuery({
    queryKey: ["coupons", search],
    queryFn: () => getCoupons(search),
  });

export const useCoupon = (id: number | null) =>
  useQuery({
    queryKey: ["coupon", id],
    queryFn: () => getCouponById(id as number),
    enabled: id !== null,
  });

export const useCreateCoupon = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createCoupon,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["coupons"] }),
        queryClient.invalidateQueries({ queryKey: ["stats"] }),
      ]);
    },
  });
};

export const useDeleteCoupon = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteCoupon,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["coupons"] }),
        queryClient.invalidateQueries({ queryKey: ["stats"] }),
      ]);
    },
  });
};
