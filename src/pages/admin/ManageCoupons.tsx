import { useState } from "react";
import { toast } from "sonner";
import ActionCell from "../../components/ui/ActionCell";
import ConfirmDialog from "../../components/modals/ConfirmDialog";
import FormattedInput from "../../components/ui/FormattedInput";
import Modal from "../../components/modals/Modal";
import { getErrorMessage } from "../../helpers/api";
import { formatterUtility } from "../../helpers/formatterUtility";
import {
  useCoupon,
  useCoupons,
  useCreateCoupon,
  useDeleteCoupon,
} from "../../hooks/useCoupons";
import type { TableColumnProps } from "../../lib/interfaces";
import type { Coupon } from "../../services/couponService";
import ReusableTable from "../../utility/ReusableTable";

const ManageCoupons = () => {
  const [search, setSearch] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [amount, setAmount] = useState(0);
  const [selectedCouponId, setSelectedCouponId] = useState<number | null>(null);
  const [couponToDelete, setCouponToDelete] = useState<Coupon | null>(null);
  const { data = [], error, isLoading, refetch, isFetching } = useCoupons(search);
  const {
    data: selectedCoupon,
    isLoading: isLoadingCoupon,
    error: couponDetailError,
  } = useCoupon(selectedCouponId);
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
      const response = await createMutation.mutateAsync(amount);
      toast.success(response.message || "Coupon created successfully");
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
          onView={() => setSelectedCouponId(coupon.id)}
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
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <input
            type="search"
            name="search"
            aria-label="Search coupons"
            placeholder="Search coupons (e.g. code or amount)"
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

      {selectedCouponId !== null && (
        <Modal onClose={() => setSelectedCouponId(null)}>
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-900">
              Coupon Details
            </h2>
            {isLoadingCoupon ? (
              <p className="py-6 text-center text-sm text-gray-500">
                Loading coupon details...
              </p>
            ) : couponDetailError ? (
              <p className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {getErrorMessage(
                  couponDetailError,
                  "Failed to load coupon details",
                )}
              </p>
            ) : selectedCoupon ? (
              <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-gray-500">Coupon code</dt>
                  <dd className="font-semibold text-gray-900">
                    {selectedCoupon.code}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-gray-500">Amount</dt>
                  <dd className="font-semibold text-gray-900">
                    {formatterUtility(Number(selectedCoupon.amount))}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-gray-500">Status</dt>
                  <dd className="font-medium text-gray-900">
                    {selectedCoupon.is_used ? "Used" : "Available"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-gray-500">Created by</dt>
                  <dd className="text-gray-900">
                    {selectedCoupon.created_by || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-gray-500">Used by</dt>
                  <dd className="text-gray-900">
                    {selectedCoupon.used_by || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-gray-500">Used on order</dt>
                  <dd className="text-gray-900">
                    {selectedCoupon.used_on_order || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-gray-500">Used at</dt>
                  <dd className="text-gray-900">
                    {selectedCoupon.used_at
                      ? new Date(selectedCoupon.used_at).toLocaleString()
                      : "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-gray-500">Created at</dt>
                  <dd className="text-gray-900">
                    {new Date(selectedCoupon.created_at).toLocaleString()}
                  </dd>
                </div>
              </dl>
            ) : null}
          </div>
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
