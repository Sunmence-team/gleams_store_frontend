import { useFormik } from "formik";
import * as Yup from "yup";
import { toast } from "sonner";
import { getErrorMessage } from "../../helpers/api";
import {
  useCreateCategory,
  useUpdateCategory,
} from "../../hooks/useCategories";
import type {
  Category,
  CategoryInput,
} from "../../services/categoryService";

interface CategoryFormProps {
  category?: Category;
  onSuccess: () => void;
  onCancel: () => void;
}

const CategoryForm = ({
  category,
  onSuccess,
  onCancel,
}: CategoryFormProps) => {
  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();
  const isEditing = Boolean(category);

  const formik = useFormik<CategoryInput>({
    initialValues: {
      name: category?.name ?? "",
    },
    validationSchema: Yup.object({
      name: Yup.string()
        .trim()
        .required("Category name is required."),
    }),
    onSubmit: async (values, { setSubmitting }) => {
      const trimmedName = values.name.trim();
      try {
        const response = category
          ? await updateMutation.mutateAsync({
              id: category.id,
              name: trimmedName,
            })
          : await createMutation.mutateAsync({ name: trimmedName });

        toast.success(
          response.message ||
            `Category ${isEditing ? "updated" : "created"} successfully.`,
        );
        onSuccess();
      } catch (error) {
        toast.error(
          getErrorMessage(
            error,
            `Failed to ${isEditing ? "update" : "create"} category.`,
          ),
        );
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <form onSubmit={formik.handleSubmit} className="space-y-4">
      <div className="flex flex-col gap-1">
        <label htmlFor="category-name" className="text-sm font-medium">
          Category name
        </label>
        <input
          id="category-name"
          name="name"
          type="text"
          value={formik.values.name}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          placeholder="e.g. Wine"
          className="h-11 w-full rounded-md border border-gray-300 px-3 text-sm outline-none focus:border-primary"
        />
        {formik.touched.name && formik.errors.name && (
          <small className="text-red-600">{formik.errors.name}</small>
        )}
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={formik.isSubmitting}
          className="rounded-md bg-gray-100 px-4 py-2 text-sm text-gray-800 disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={formik.isSubmitting || !formik.isValid}
          className="rounded-md bg-primary px-4 py-2 text-sm text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {formik.isSubmitting
            ? "Saving..."
            : isEditing
              ? "Save changes"
              : "Create category"}
        </button>
      </div>
    </form>
  );
};

export default CategoryForm;
