import api from "../helpers/api";

export interface SalesRep {
  id: number;
  name: string;
  email: string;
  username: string;
}

export interface CreateSalesRepInput {
  name: string;
  email: string;
  username: string;
  password: string;
}

export interface UpdateSalesRepInput {
  id: number;
  username: string;
  password: string;
}

interface SalesRepsResponse {
  sales_reps: SalesRep[];
}

interface SalesRepMutationResponse {
  message?: string;
}

export const getSalesReps = async (search: string): Promise<SalesRep[]> => {
  const { data } = await api.get<SalesRepsResponse>("/api/sales-reps", {
    params: { search },
  });
  return data.sales_reps;
};

export const createSalesRep = async (
  salesRep: CreateSalesRepInput,
): Promise<SalesRepMutationResponse> => {
  const { data } = await api.post<SalesRepMutationResponse>(
    "/api/sales-reps",
    salesRep,
  );
  return data;
};

export const updateSalesRep = async ({
  id,
  username,
  password,
}: UpdateSalesRepInput): Promise<SalesRepMutationResponse> => {
  const { data } = await api.put<SalesRepMutationResponse>(
    `/api/sales-reps/${id}`,
    { username, password },
  );
  return data;
};

export const deleteSalesRep = async (id: number): Promise<void> => {
  await api.delete(`/api/sales-reps/${id}`);
};
