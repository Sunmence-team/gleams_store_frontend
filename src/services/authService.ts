import api from "../helpers/api";

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  token: string;
  user: {
    id: number;
    name: string;
    username: string;
    role: string;
  };
}

export const login = async (
  credentials: LoginCredentials,
): Promise<LoginResponse> => {
  const { data } = await api.post<LoginResponse>("/api/login", credentials);
  return data;
};
