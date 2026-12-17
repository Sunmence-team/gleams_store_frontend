import { useState } from "react";
import { toast } from "sonner";
import ActionCell from "../../components/ui/ActionCell";
import SalesRepForm from "../../components/forms/SalesRepForm";
import ConfirmDialog from "../../components/modals/ConfirmDialog";
import Modal from "../../components/modals/Modal";
import ReusableTable from "../../utility/ReusableTable";
import { getErrorMessage } from "../../helpers/api";
import {
  useDeleteSalesRep,
  useSalesReps,
} from "../../hooks/useSalesReps";
import type { TableColumnProps } from "../../lib/interfaces";
import type { SalesRep } from "../../services/salesRepService";

const ManageSalesReps = () => {
  const [search, setSearch] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [salesRepToUpdate, setSalesRepToUpdate] = useState<SalesRep | null>(
    null,
  );
  const [salesRepToDelete, setSalesRepToDelete] = useState<SalesRep | null>(
    null,
  );
  const { data = [], error, isLoading } = useSalesReps(search);
  const deleteMutation = useDeleteSalesRep();

  const closeFormModal = () => {
    setIsCreateModalOpen(false);
    setSalesRepToUpdate(null);
  };

  const confirmDelete = async () => {
    if (!salesRepToDelete) return;

    try {
      await deleteMutation.mutateAsync(salesRepToDelete.id);
      toast.success("Sales rep deleted successfully.");
      setSalesRepToDelete(null);
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to delete sales rep."));
    }
  };

  const columns: TableColumnProps<SalesRep>[] = [
    { key: "name", label: "Name" },
    { key: "email", label: "Email" },
    { key: "username", label: "Username" },
    {
      key: "actions",
      label: "Actions",
      className: "w-24 px-3 py-1 text-center",
      render: (salesRep) => (
        <ActionCell
          rowId={salesRep.id}
          onEdit={() => setSalesRepToUpdate(salesRep)}
          onDelete={() => setSalesRepToDelete(salesRep)}
        />
      ),
    },
  ];

  return (
    <>
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">
            Manage Sales Reps
          </h1>
          <p className="text-sm text-gray-500">
            Create and manage sales rep accounts.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="h-11 shrink-0 rounded-md bg-primary px-4 text-sm text-white"
        >
          Create Sales Rep
        </button>
      </div>

      <section className="min-w-0 rounded-xl bg-white p-4">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <input
            type="search"
            name="search"
            aria-label="Search sales reps"
            placeholder="Search sales reps"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="min-w-0 flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm outline-none sm:w-64"
          />
        </div>
        <ReusableTable
          columns={columns}
          data={data}
          isLoading={isLoading}
          error={error}
          hasPagination={false}
        />
      </section>

      {(isCreateModalOpen || salesRepToUpdate) && (
        <Modal onClose={closeFormModal}>
          <h2 className="mb-4 text-xl font-semibold">
            {salesRepToUpdate ? "Update sales rep" : "Create sales rep"}
          </h2>
          <SalesRepForm
            key={salesRepToUpdate?.id ?? "new-sales-rep"}
            salesRep={salesRepToUpdate ?? undefined}
            onSuccess={closeFormModal}
            onCancel={closeFormModal}
          />
        </Modal>
      )}

      <ConfirmDialog
        isOpen={Boolean(salesRepToDelete)}
        title="Delete sales rep?"
        message={
          salesRepToDelete
            ? `This will permanently delete ${salesRepToDelete.name}'s account. This action cannot be undone.`
            : undefined
        }
        confirmText="Delete"
        onCancel={() => setSalesRepToDelete(null)}
        onConfirm={() => void confirmDelete()}
        isLoading={deleteMutation.isPending}
      />
    </>
  );
};

export default ManageSalesReps;
