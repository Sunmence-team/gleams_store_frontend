import api from "../helpers/api";

export interface Product {
  id: number;
  items: string;
  price: string;
  category: string;
  in_stock: number;
  total_sold: number;
  created_at: string;
  updated_at: string;
}

interface ProductsResponse {
  products: Product[];
}

export interface ProductInput {
  items: string;
  price: string | number;
  category: string;
  in_stock: string | number;
}

interface ProductMutationResponse {
  message?: string;
}

export interface UpdateProductInput {
  id: number;
  product: ProductInput;
}

export const getProducts = async (search: string): Promise<Product[]> => {
  const { data } = await api.get<ProductsResponse>("/api/get_product", {
    params: { search },
  });
  return data.products;
};

export const createProduct = async (
  product: ProductInput,
): Promise<ProductMutationResponse> => {
  const { data } = await api.post<ProductMutationResponse>(
    "/api/create_product",
    product,
  );
  return data;
};

export const updateProduct = async ({
  id,
  product,
}: UpdateProductInput): Promise<ProductMutationResponse> => {
  const { data } = await api.post<ProductMutationResponse>(
    `/api/products/update/${id}`,
    { ...product, product_id: id },
  );
  return data;
};

export const deleteProduct = async (id: number): Promise<void> => {
  await api.delete(`/api/delete_product/${id}`);
};
