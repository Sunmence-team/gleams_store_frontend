import { useState } from "react";
import { toast } from "sonner";
import { getErrorMessage } from "../../helpers/api";
import { useDeleteProduct, useProducts } from "../../hooks/useProducts";
import type { TableColumnProps } from "../../lib/interfaces";
import ActionCell from "../../components/ui/ActionCell";
import ConfirmDialog from "../../components/modals/ConfirmDialog";
import Modal from "../../components/modals/Modal";
import ReusableTable from "../../utility/ReusableTable";
import ProductForm from "./products/ProductForm";
import type { Product } from "../../services/productService";
import { formatterUtility } from "../../helpers/formatterUtility";
import ReusableStatusCard from "../../components/cards/ReusableStatusCard";

type EditableProduct = Pick<
  Product,
  "id" | "items" | "price" | "category" | "in_stock"
>;

const ManageProducts = () => {
  const [search, setSearch] = useState("");
  const [productToUpdate, setProductToUpdate] =
    useState<EditableProduct | null>(null);
  const [productToDelete, setProductToDelete] =
    useState<EditableProduct | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const {
    data = [],
    error,
    isLoading,
    refetch,
    isFetching,
  } = useProducts(search);
  const deleteMutation = useDeleteProduct();

  const closeProductModal = () => {
    setIsCreateModalOpen(false);
    setProductToUpdate(null);
  };

  const handleDelete = async () => {
    if (!productToDelete) return;

    try {
      await deleteMutation.mutateAsync(productToDelete.id);
      toast.success("Product deleted successfully");
      setProductToDelete(null);
    } catch (deleteError) {
      toast.error(getErrorMessage(deleteError, "Failed to delete product"));
    }
  };

  const columns: TableColumnProps<Product>[] = [
    {
      key: "items",
      label: "Product",
      render: (product) => <span className="capitalize">{product.items}</span>,
    },
    {
      key: "price",
      label: "Price",
      render: (product) => formatterUtility(Number(product.price)),
    },
    { key: "category", label: "Category" },
    // { key: "in_stock", label: "In stock" },
    { key: "total_sold", label: "Total sold" },
    {
      key: "quantity left",
      label: "Quantity Left",
      render: (product) => {
        const quantityLeft =
          Number(product.in_stock) - Number(product.total_sold);
        const outOfStock = quantityLeft <= 0;
        return (
          <div className="space-y-1">
            <span className="block">{formatterUtility(quantityLeft, true)}</span>
            {outOfStock && (
              <ReusableStatusCard
                currentStatus={outOfStock ? "failed" : "all"}
                displayText="Out of Stock"
              />
            )}
          </div>
        );
      },
    },
    {
      key: "actions",
      label: "Actions",
      className: "w-24 px-3 py-1 text-center",
      render: (product) => (
        <ActionCell
          rowId={product.id}
          onEdit={() => setProductToUpdate(product)}
          onDelete={() => setProductToDelete(product)}
        />
      ),
    },
  ];

  return (
    <>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-extrabold text-gray-900">
            Product Management
          </h2>
          <p className="text-sm text-gray-500">
            Manage your product inventory with ease
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setProductToUpdate(null);
            setIsCreateModalOpen(true);
          }}
          className="rounded-md bg-primary px-4 h-11 text-sm text-white"
        >
          Add Product
        </button>
      </div>
      <div className="flex flex-col gap-6 lg:flex-row">
        <section className="min-w-0 flex-1 rounded-xl bg-white p-4">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <input
              type="search"
              name="search"
              aria-label="Search products"
              placeholder="Search products"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="min-w-0 flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm outline-none sm:w-64"
            />
            <button
              type="button"
              onClick={() => void refetch()}
              disabled={isLoading || isFetching}
              className="rounded-md bg-primary px-4 py-2 text-sm text-white disabled:opacity-50"
            >
              {isLoading || isFetching ? "Refreshing..." : "Refresh"}
            </button>
          </div>
          <ReusableTable
            columns={columns}
            data={data}
            isLoading={isLoading}
            error={error}
            hasPagination={false}
          />
        </section>
      </div>

      {(isCreateModalOpen || productToUpdate) && (
        <Modal onClose={closeProductModal}>
          <div>
            {productToUpdate && (
              <h3 className="mb-4 text-xl font-bold">
                Update Product: {productToUpdate.items}
              </h3>
            )}
            <ProductForm
              productData={productToUpdate ?? undefined}
              onSuccess={closeProductModal}
              onCancel={closeProductModal}
            />
          </div>
        </Modal>
      )}

      <ConfirmDialog
        isOpen={Boolean(productToDelete)}
        title="Delete product?"
        message={
          productToDelete
            ? `Are you sure you want to delete ${productToDelete.items}? This action cannot be undone.`
            : undefined
        }
        confirmText="Delete"
        onCancel={() => setProductToDelete(null)}
        onConfirm={() => void handleDelete()}
        isLoading={deleteMutation.isPending}
      />
    </>
  );
};

export default ManageProducts;
