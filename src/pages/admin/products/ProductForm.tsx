import React from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { toast } from "sonner";
import { getErrorMessage } from "../../../helpers/api";
import { useCreateProduct, useUpdateProduct } from "../../../hooks/useProducts";
import { useCategories } from "../../../hooks/useCategories";
import type { ProductInput } from "../../../services/productService";
import FormattedInput from "../../../components/ui/FormattedInput";

type FormValues = ProductInput;

interface ProductFormProps {
  productData?: FormValues & { id: number };
  onSuccess?: () => void;
  onCancel?: () => void;
}

const ProductForm: React.FC<ProductFormProps> = ({
  productData,
  onSuccess,
  onCancel,
}) => {
  const createProductMutation = useCreateProduct();
  const updateProductMutation = useUpdateProduct();
  const {
    data: categories = [],
    isLoading: isLoadingCategories,
  } = useCategories("");

  const isEditMode = !!productData;

  const categoryOptions = [...categories.map((category) => category.name)];
  if (
    isEditMode &&
    productData.category &&
    !categoryOptions.some(
      (name) => name.toLowerCase() === productData.category.toLowerCase(),
    )
  ) {
    categoryOptions.unshift(productData.category);
  }

  const initialValues: FormValues = {
    items: isEditMode ? productData.items : "",
    price: isEditMode ? productData.price : "",
    category: isEditMode ? productData.category : "",
    in_stock: isEditMode ? "" : "",
  };

  const formik = useFormik({
    initialValues,
    validationSchema: Yup.object({
      items: Yup.string().required("Item name is required!"),
      price: Yup.number()
        .required("Price is required!")
        .positive("Price must be positive"),
      category: Yup.string().when([], {
        is: () => !isEditMode,
        then: (schema) => schema.required("Category is required!"),
        otherwise: (schema) => schema.optional(),
      }),
      in_stock: Yup.number()
        .when([], {
          is: () => !isEditMode,
          then: (schema) =>
            schema
              .required("Quantity is required")
              .min(0, "Quantity cannot be negative"),
          otherwise: (schema) => schema.min(0).optional(),
        })
        .typeError("Stock quantity must be a number"),
    }),
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      try {
        const response = productData
          ? await updateProductMutation.mutateAsync({
              id: productData.id,
              product: values,
            })
          : await createProductMutation.mutateAsync(values);

        toast.success(
          response.message ||
            `Product ${isEditMode ? "updated" : "created"} successfully`,
        );

        if (!isEditMode) resetForm();
        onSuccess?.();
      } catch (error) {
        toast.error(
          getErrorMessage(
            error,
            `Failed to ${isEditMode ? "update" : "create"} product`,
          ),
        );
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <div>
      {!isEditMode && (
        <h3 className="text-2xl font-semibold text-gray-900 mb-6">
          Add New Product
        </h3>
      )}

      <form onSubmit={formik.handleSubmit} className="space-y-5">
        {/* 1. Item Name Field */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Item Name
          </label>
          <input
            type="text"
            name="items"
            value={formik.values.items}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none transition-all duration-200 ${
              formik.touched.items && formik.errors.items
                ? "border-red-500"
                : ""
            }`}
            placeholder="Enter product name"
          />
          {formik.touched.items && formik.errors.items && (
            <p className="text-red-500 text-sm mt-1">{formik.errors.items}</p>
          )}
        </div>

        {/* 2. Price Field */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Price (₦)
          </label>
          <FormattedInput
            name="price"
            value={formik.values.price}
            onChange={(event) => {
              void formik.setFieldValue("price", event.target.value);
            }}
            onBlur={formik.handleBlur}
            className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none transition-all duration-200 ${
              formik.touched.price && formik.errors.price
                ? "border-red-500"
                : ""
            }`}
            placeholder="Enter price"
          />
          {formik.touched.price && formik.errors.price && (
            <p className="text-red-500 text-sm mt-1">{formik.errors.price}</p>
          )}
        </div>

        {/* 3. Category Field */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Category
          </label>
          <select
            name="category"
            value={formik.values.category || ""}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            disabled={isLoadingCategories}
            className={`w-full px-4 py-2 capitalize border border-gray-300 rounded-lg focus:outline-none transition-all duration-200 disabled:bg-gray-50 ${
              formik.touched.category && formik.errors.category
                ? "border-red-500"
                : ""
            }`}
          >
            <option value="" disabled>
              {isLoadingCategories
                ? "Loading categories..."
                : categoryOptions.length === 0
                  ? "No categories available"
                  : "Select a category"}
            </option>
            {categoryOptions.map((categoryName) => (
              <option key={categoryName} value={categoryName}>
                {categoryName}
              </option>
            ))}
          </select>
          {formik.touched.category && formik.errors.category && (
            <p className="text-red-500 text-sm mt-1">
              {formik.errors.category}
            </p>
          )}
        </div>

        {/* 4. Quantity Field */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Quantity
          </label>
          <input
            type="number"
            name="in_stock"
            value={formik.values.in_stock}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none transition-all duration-200 ${
              formik.touched.in_stock && formik.errors.in_stock
                ? "border-red-500"
                : ""
            }`}
            placeholder="Enter quantity"
          />
          {formik.touched.in_stock && formik.errors.in_stock && (
            <p className="text-red-500 text-sm mt-1">
              {formik.errors.in_stock}
            </p>
          )}
        </div>

        {/* Submit/Action Button(s) */}
        {isEditMode ? (
          // Edit Mode Buttons (Submit and Cancel)
          <div className="flex justify-end space-x-3 pt-2">
            <button
              type="button"
              onClick={onCancel} // Use the onCancel prop to close the modal
              disabled={formik.isSubmitting}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={formik.isSubmitting || !formik.isValid}
              className={`px-4 py-2 text-sm font-medium text-white bg-primary rounded-md transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {formik.isSubmitting ? "Saving Changes..." : "Save Changes"}
            </button>
          </div>
        ) : (
          // Create Mode Button (Single submit button)
          <button
            type="submit"
            disabled={formik.isSubmitting}
            className={`w-full py-3 rounded-lg text-white font-medium transition-all duration-300 cursor-pointer bg-primary disabled:bg-primary/50 disabled:cursor-not-allowed`}
          >
            {formik.isSubmitting ? "Adding..." : "Add Product"}
          </button>
        )}
      </form>
    </div>
  );
};

export default ProductForm;
