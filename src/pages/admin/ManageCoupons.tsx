import { useState } from "react";
import { toast } from "sonner";
import ActionCell from "../../components/ui/ActionCell";
import ConfirmDialog from "../../components/modals/ConfirmDialog";
import FormattedInput from "../../components/ui/FormattedInput";
import Modal from "../../components/modals/Modal";
import { getErrorMessage } from "../../helpers/api";
import { formatterUtility } from "../../helpers/formatterUtility";
import {
  useCoupons,
  useCreateCoupon,
  useDeleteCoupon,
} from "../../hooks/useCoupons";
import type { TableColumnProps } from "../../lib/interfaces";
import type { Coupon } from "../../services/couponService";
import ReusableTable from "../../utility/ReusableTable";

const ManageCoupons = () => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [amount, setAmount] = useState(0);
  const [couponToDelete, setCouponToDelete] = useState<Coupon | null>(null);
  const { data = [], error, isLoading } = useCoupons();
  const createMutation = useCreateCoupon();
  const deleteMutation = useDeleteCoupon();

  const closeCreateModal = () => {
    setIsCreateModalOpen(false);
    setAmount(0);
  };

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!Number.isFinite(amount) || amount <= 0) {
      toast.error("Enter a coupon amount greater than zero.");
      return;
    }

    try {
      await createMutation.mutateAsync(amount);
      toast.success("Coupon created successfully");
      closeCreateModal();
    } catch (createError) {
      toast.error(getErrorMessage(createError, "Failed to create coupon"));
    }
  };

  const handleDelete = async () => {
    if (!couponToDelete) return;

    try {
      await deleteMutation.mutateAsync(couponToDelete.id);
      toast.success("Coupon deleted successfully");
      setCouponToDelete(null);
    } catch (deleteError) {
      toast.error(getErrorMessage(deleteError, "Failed to delete coupon"));
    }
  };

  const columns: TableColumnProps<Coupon>[] = [
    { key: "code", label: "Coupon code" },
    {
      key: "amount",
      label: "Amount",
      render: (coupon) => formatterUtility(Number(coupon.amount)),
    },
    {
      key: "status",
      label: "Status",
      render: (coupon) => (
        <span
          className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
            coupon.is_used
              ? "bg-slate-100 text-slate-600"
              : "bg-green-50 text-green-700"
          }`}
        >
          {coupon.is_used ? "Used" : "Available"}
        </span>
      ),
    },
    { key: "created_by", label: "Created by" },
    {
      key: "created_at",
      label: "Created",
      render: (coupon) => new Date(coupon.created_at).toLocaleDateString(),
    },
    {
      key: "actions",
      label: "Actions",
      className: "w-24 px-3 py-1 text-center",
      render: (coupon) => (
        <ActionCell
          rowId={coupon.id}
          onDelete={() => setCouponToDelete(coupon)}
        />
      ),
    },
  ];

  return (
    <>
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">
            Coupon Management
          </h1>
          <p className="text-sm text-gray-500">
            Create and manage discount codes
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="h-11 shrink-0 rounded-md bg-primary px-4 text-sm text-white"
        >
          Add Coupon
        </button>
      </div>

      <section className="min-w-0 rounded-xl bg-white p-4">
        <ReusableTable
          columns={columns}
          data={data}
          isLoading={isLoading}
          error={error}
          hasPagination={false}
        />
      </section>

      {isCreateModalOpen && (
        <Modal onClose={closeCreateModal}>
          <form onSubmit={handleCreate} className="space-y-5">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                Create coupon
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                A six-character coupon code will be generated automatically.
              </p>
            </div>
            <div>
              <label
                htmlFor="couponAmount"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Coupon amount
              </label>
              <FormattedInput
                id="couponAmount"
                name="amount"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                min={1}
                required
                className="h-11 w-full rounded-md border border-gray-300 px-3 text-sm outline-none focus:border-primary"
                placeholder="Enter amount"
              />
            </div>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={closeCreateModal}
                disabled={createMutation.isPending}
                className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={createMutation.isPending || amount <= 0}
                className="rounded-md bg-primary px-4 py-2 text-sm text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {createMutation.isPending ? "Creating..." : "Create coupon"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      <ConfirmDialog
        isOpen={Boolean(couponToDelete)}
        title="Delete coupon?"
        message={
          couponToDelete
            ? `Are you sure you want to delete coupon ${couponToDelete.code}? This action cannot be undone.`
            : undefined
        }
        confirmText="Delete"
        onCancel={() => setCouponToDelete(null)}
        onConfirm={() => void handleDelete()}
        isLoading={deleteMutation.isPending}
      />
    </>
  );
};

export default ManageCoupons;
