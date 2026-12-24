import { useMutation } from "@tanstack/react-query";
import { previewOrder } from "../services/orderService";

export const usePreviewOrder = () =>
  useMutation({
    mutationFn: previewOrder,
  });
