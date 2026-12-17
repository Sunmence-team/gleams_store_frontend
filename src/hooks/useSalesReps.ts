import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createSalesRep,
  deleteSalesRep,
  getSalesReps,
  updateSalesRep,
} from "../services/salesRepService";

export const useSalesReps = (search: string) =>
  useQuery({
    queryKey: ["sales-reps", search],
    queryFn: () => getSalesReps(search),
  });

export const useCreateSalesRep = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createSalesRep,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["sales-reps"] }),
  });
};

export const useUpdateSalesRep = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateSalesRep,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["sales-reps"] }),
  });
};

export const useDeleteSalesRep = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteSalesRep,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["sales-reps"] }),
  });
};
