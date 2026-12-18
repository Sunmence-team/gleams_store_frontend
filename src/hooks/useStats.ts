import { useQuery } from "@tanstack/react-query";
import { getStats } from "../services/statsService";
import { useUser } from "./useUser";

export const useStats = () => {
  const { role, user } = useUser();

  return useQuery({
    queryKey: ["stats", role, user?.id],
    queryFn: getStats,
  });
};
