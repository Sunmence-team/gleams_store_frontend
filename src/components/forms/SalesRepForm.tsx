import { useFormik } from "formik";
import * as Yup from "yup";
import { toast } from "sonner";
import { getErrorMessage } from "../../helpers/api";
import {
  useCreateSalesRep,
  useUpdateSalesRep,
} from "../../hooks/useSalesReps";
import type {
  CreateSalesRepInput,
  SalesRep,
} from "../../services/salesRepService";

interface SalesRepFormProps {
  salesRep?: SalesRep;
  onSuccess: () => void;
  onCancel: () => void;
}

const SalesRepForm = ({
  salesRep,
  onSuccess,
  onCancel,
}: SalesRepFormProps) => {
  const createMutation = useCreateSalesRep();
  const updateMutation = useUpdateSalesRep();
  const isEditing = Boolean(salesRep);

  const formik = useFormik<CreateSalesRepInput>({
    initialValues: {
      name: salesRep?.name ?? "",
      email: salesRep?.email ?? "",
      username: salesRep?.username ?? "",
      password: "",
    },
    validationSchema: Yup.object({
      name: isEditing
        ? Yup.string().optional()
        : Yup.string().required("Name is required."),
      email: isEditing
        ? Yup.string().optional()
        : Yup.string()
            .email("Enter a valid email.")
            .required("Email is required."),
      username: Yup.string().required("Username is required."),
      password: Yup.string()
        .min(8, "Password must be at least 8 characters.")
        .required("Password is required."),
    }),
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const response = salesRep
          ? await updateMutation.mutateAsync({
              id: salesRep.id,
              username: values.username,
              password: values.password,
            })
          : await createMutation.mutateAsync(values);

        toast.success(
          response.message ||
            `Sales rep ${isEditing ? "updated" : "created"} successfully.`,
        );
        onSuccess();
      } catch (error) {
        toast.error(
          getErrorMessage(
            error,
            `Failed to ${isEditing ? "update" : "create"} sales rep.`,
          ),
        );
      } finally {
        setSubmitting(false);
      }
    },
  });

  const renderFieldError = (name: keyof CreateSalesRepInput) =>
    formik.touched[name] && formik.errors[name] ? (
      <small className="text-red-600">{formik.errors[name]}</small>
    ) : null;

  const inputClass =
    "h-11 w-full rounded-md border border-gray-300 px-3 text-sm outline-none focus:border-primary";

  return (
    <form onSubmit={formik.handleSubmit} className="space-y-4">
      {!isEditing && (
        <>
          <div className="flex flex-col gap-1">
            <label htmlFor="rep-name" className="text-sm font-medium">
              Name
            </label>
            <input
              id="rep-name"
              name="name"
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={inputClass}
              autoComplete="name"
            />
            {renderFieldError("name")}
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="rep-email" className="text-sm font-medium">
              Email
            </label>
            <input
              id="rep-email"
              name="email"
              type="email"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={inputClass}
              autoComplete="email"
            />
            {renderFieldError("email")}
          </div>
        </>
      )}

      <div className="flex flex-col gap-1">
        <label htmlFor="rep-username" className="text-sm font-medium">
          Username
        </label>
        <input
          id="rep-username"
          name="username"
          value={formik.values.username}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          className={inputClass}
          autoComplete="username"
        />
        {renderFieldError("username")}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="rep-password" className="text-sm font-medium">
          {isEditing ? "New password" : "Password"}
        </label>
        <input
          id="rep-password"
          name="password"
          type="password"
          value={formik.values.password}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          className={inputClass}
          autoComplete="new-password"
        />
        {renderFieldError("password")}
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
              : "Create sales rep"}
        </button>
      </div>
    </form>
  );
};

export default SalesRepForm;
