import api from "../helpers/api";

export interface Category {
  id: number;
  name: string;
  is_hidden?: boolean;
  status: boolean | number | string;
  created_at: string;
  updated_at?: string;
}

interface CategoriesResponse {
  categories: Category[];
}

export interface CategoryInput {
  name: string;
}

export interface UpdateCategoryInput {
  id: number;
  name: string;
}

interface CategoryMutationResponse {
  message?: string;
  category?: Category;
}

export const isCategoryVisible = (
  status: Category["status"] | undefined,
): boolean => {
  if (typeof status === "boolean") return status;
  if (typeof status === "number") return status === 1;
  if (typeof status === "string") {
    const normalized = status.trim().toLowerCase();
    return ["1", "true", "active", "visible", "on", "enabled"].includes(
      normalized,
    );
  }
  return true;
};

export const getCategories = async (search = ""): Promise<Category[]> => {
  const trimmed = search.trim();
  const { data } = await api.get<CategoriesResponse>("/api/categories", {
    params: trimmed ? { search: trimmed } : undefined,
  });
  return data.categories;
};

export const createCategory = async (
  category: CategoryInput,
): Promise<CategoryMutationResponse> => {
  const { data } = await api.post<CategoryMutationResponse>(
    "/api/categories",
    category,
  );
  return data;
};

export const updateCategory = async ({
  id,
  name,
}: UpdateCategoryInput): Promise<CategoryMutationResponse> => {
  const { data } = await api.put<CategoryMutationResponse>(
    `/api/categories/${id}`,
    { name },
  );
  return data;
};

export const toggleCategoryVisibility = async (
  id: number,
): Promise<CategoryMutationResponse> => {
  const { data } = await api.patch<CategoryMutationResponse>(
    `/api/categories/${id}/visibility`,
  );
  return data;
};

export const deleteCategory = async (id: number): Promise<void> => {
  await api.delete(`/api/categories/${id}`);
};
