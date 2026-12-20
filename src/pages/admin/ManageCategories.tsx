import { useState } from "react";
import { IoEyeOffOutline, IoEyeOutline } from "react-icons/io5";
import { toast } from "sonner";
import CategoryForm from "../../components/forms/CategoryForm";
import ConfirmDialog from "../../components/modals/ConfirmDialog";
import Modal from "../../components/modals/Modal";
import ActionCell from "../../components/ui/ActionCell";
import { getErrorMessage } from "../../helpers/api";
import {
  useCategories,
  useDeleteCategory,
  useToggleCategoryVisibility,
} from "../../hooks/useCategories";
import type { TableColumnProps } from "../../lib/interfaces";
import {
  isCategoryVisible,
  type Category,
} from "../../services/categoryService";
import ReusableTable from "../../utility/ReusableTable";

const ManageCategories = () => {
  const [search, setSearch] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [categoryToUpdate, setCategoryToUpdate] = useState<Category | null>(
    null,
  );
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(
    null,
  );
  const { data = [], error, isLoading, refetch } = useCategories(search);
  const toggleVisibilityMutation = useToggleCategoryVisibility();
  const deleteMutation = useDeleteCategory();

  const closeFormModal = () => {
    setIsCreateModalOpen(false);
    setCategoryToUpdate(null);
  };

  const handleToggleVisibility = async (category: Category) => {
    try {
      const response = await toggleVisibilityMutation.mutateAsync(category.id);
      const currentlyVisible = isCategoryVisible(category.status);
      toast.success(
        response.message ||
          `Category ${currentlyVisible ? "hidden" : "made visible"} successfully.`,
      );
    } catch (toggleError) {
      toast.error(
        getErrorMessage(toggleError, "Failed to update category visibility."),
      );
    }
  };

  const handleDelete = async () => {
    if (!categoryToDelete) return;

    try {
      await deleteMutation.mutateAsync(categoryToDelete.id);
      toast.success("Category deleted successfully.");
      setCategoryToDelete(null);
    } catch (deleteError) {
      toast.error(getErrorMessage(deleteError, "Failed to delete category."));
    }
  };

  const columns: TableColumnProps<Category>[] = [
    {
      key: "name",
      label: "Category",
      render: (category) => (
        <span className="capitalize">{category.name}</span>
      ),
    },
    {
      key: "status",
      label: "Visibility",
      render: (category) => {
        const visible = isCategoryVisible(category.status);
        return (
          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
              visible
                ? "bg-green-50 text-green-700"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            {visible ? "Visible" : "Hidden"}
          </span>
        );
      },
    },
    {
      key: "created_at",
      label: "Created",
      render: (category) => {
        const parsed = new Date(category.created_at);
        return Number.isNaN(parsed.getTime())
          ? category.created_at || "—"
          : parsed.toLocaleDateString();
      },
    },
    {
      key: "actions",
      label: "Actions",
      className: "w-24 px-3 py-1 text-center",
      render: (category) => {
        const visible = isCategoryVisible(category.status);
        return (
          <ActionCell
            rowId={category.id}
            onEdit={() => setCategoryToUpdate(category)}
            onDelete={() => setCategoryToDelete(category)}
            otherActions={[
              {
                name: visible ? "Hide" : "Show",
                icon: visible ? <IoEyeOffOutline /> : <IoEyeOutline />,
                action: () => void handleToggleVisibility(category),
              },
            ]}
          />
        );
      },
    },
  ];

  return (
    <>
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">
            Manage Categories
          </h1>
          <p className="text-sm text-gray-500">
            Create, edit, and control category visibility.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setCategoryToUpdate(null);
            setIsCreateModalOpen(true);
          }}
          className="h-11 shrink-0 rounded-md bg-primary px-4 text-sm text-white"
        >
          Add Category
        </button>
      </div>

      <section className="min-w-0 rounded-xl bg-white p-4">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <input
            type="search"
            name="search"
            aria-label="Search categories"
            placeholder="Search categories"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="min-w-0 flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm outline-none sm:w-64"
          />
          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isLoading}
            className="rounded-md bg-primary px-4 py-2 text-sm text-white disabled:opacity-50"
          >
            Refresh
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

      {(isCreateModalOpen || categoryToUpdate) && (
        <Modal onClose={closeFormModal}>
          <h2 className="mb-4 text-xl font-semibold">
            {categoryToUpdate ? "Update category" : "Create category"}
          </h2>
          <CategoryForm
            key={categoryToUpdate?.id ?? "new-category"}
            category={categoryToUpdate ?? undefined}
            onSuccess={closeFormModal}
            onCancel={closeFormModal}
          />
        </Modal>
      )}

      <ConfirmDialog
        isOpen={Boolean(categoryToDelete)}
        title="Delete category?"
        message={
          categoryToDelete
            ? `Are you sure you want to delete "${categoryToDelete.name}"? This action cannot be undone.`
            : undefined
        }
        confirmText="Delete"
        onCancel={() => setCategoryToDelete(null)}
        onConfirm={() => void handleDelete()}
        isLoading={deleteMutation.isPending}
      />
    </>
  );
};

export default ManageCategories;
