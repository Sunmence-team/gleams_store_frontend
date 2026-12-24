import { useEffect, useState } from "react";
import { toast } from "sonner";
import { getErrorMessage } from "../../helpers/api";
import { useOrders } from "../../hooks/useOrders";
import ReusableTable from "../../utility/ReusableTable";
import type { TableColumnProps } from "../../lib/interfaces";
import type { Order } from "../../services/orderService";
import { formatterUtility } from "../../helpers/formatterUtility";
import ActionCell from "../../components/ui/ActionCell";
import OrderReceiptModal from "../../components/modals/OrderReceiptModal";

const AllOrder = () => {
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [search, setSearch] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [appliedMonth, setAppliedMonth] = useState("");
  const [appliedYear, setAppliedYear] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const {
    data: orderData,
    isLoading,
    error,
  } = useOrders({ month: appliedMonth, year: appliedYear, page: page, per_page: perPage, search: search});

  const columns: TableColumnProps<Order>[] = [
    { key: "order_id", label: "Order ID" },
    {
      key: "items",
      label: "Items",
      render: (order) => (
        <>
          {order.items.map((product, index) => (
            <div key={`${order.order_id}-${product.product_name}-${index}`} className="capitalize">
              {product.product_name} X{product.quantity}
            </div>
          ))}
        </>
      ),
    },
    {
      key: "total_amount",
      label: "T. Amount",
      render: (order) => formatterUtility(Number(order.total_amount)),
    },
    {
      key: "discount",
      label: "Discount",
      render: (order) =>
        order.discount ? formatterUtility(Number(order.discount)) : "-",
    },
    {
      key: "date",
      label: "Date",
      render: (order) => order.created_at.split(" ")[0],
    },
    {
      key: "time",
      label: "Time",
      render: (order) => order.created_at.split(" ")[1],
    },
    { key: "sold_by", label: "Issued By" },
    {
      key: "actions",
      label: "Actions",
      className: "w-24 px-3 py-1 text-center",
      render: (order) => (
        <ActionCell
          rowId={order.order_id}
          onView={() => setSelectedOrder(order)}
        />
      ),
    },
  ];

  useEffect(() => {
    if (error) {
      toast.error(getErrorMessage(error, "Failed to load orders"));
    }
  }, [error]);

  return (
    <>
      <div>
        <h1 className="text-3xl font-extrabold text-gray-900">
          Manage Orders
        </h1>
        <p className="text-sm text-gray-500">
          View all processed orders history.
        </p>
      </div>
      <section className="mt-8 min-w-0 rounded-xl bg-white shadow-sm p-4 space-y-6">
        <div className="flex lg:flex-row flex-col items-center justify-between gap-4">
          <input
            type="search"
            name="search"
            aria-label="Search order"
            placeholder="Search order by order id..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="min-w-0 rounded-md border border-black/30 px-3 py-2 text-sm outline-none lg:w-1/2 w-full"
          />
          <div className="flex md:flex-row items-center lg:justify-end flex-col gap-4 lg:w-auto w-full">
            <div className="flex md:flex-row flex-col lg:w-auto w-full md:items-center gap-2">
              <label className="block text-sm font-medium" htmlFor="orders-month">
                Month:
              </label>
              <select
                id="orders-month"
                value={month}
                onChange={(event) => setMonth(event.target.value)}
                className="w-full rounded-md border border-black/30 p-2 outline-none"
              >
                <option value="">All</option>
                {Array.from({ length: 12 }, (_, index) => (
                  <option key={index + 1} value={index + 1}>
                    {new Date(0, index).toLocaleString("default", {
                      month: "long",
                    })}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex md:flex-row flex-col lg:w-auto w-full md:items-center gap-2">
              <label className="block text-sm font-medium" htmlFor="orders-year">
                Year:
              </label>
              <select
                id="orders-year"
                value={year}
                onChange={(event) => setYear(event.target.value)}
                className="w-full rounded-md border border-black/30 p-2 outline-none"
              >
                <option value="">All</option>
                {Array.from({ length: 5 }, (_, index) => {
                  const yearOption = new Date().getFullYear() - index;
                  return (
                    <option key={yearOption} value={yearOption}>
                      {yearOption}
                    </option>
                  );
                })}
              </select>
            </div>

            <button
              type="button"
              onClick={() => {
                setAppliedMonth(month);
                setAppliedYear(year);
              }}
              className="rounded-md bg-primary px-4 h-11 lg:w-auto w-full text-white disabled:opacity-50"
              disabled={isLoading}
            >
              Apply Filter
            </button>
          </div>
        </div>
        <ReusableTable
          columns={columns}
          data={orderData?.orders ?? []}
          isLoading={isLoading}
          error={error}
          hasSerialNo={true}
          currentPage={orderData?.pagination.current_page ?? page}
          totalPages={orderData?.pagination.last_page ?? 1}
          totalItems={orderData?.pagination.total ?? 0}
          itemsPerPage={orderData?.pagination.per_page ?? perPage}
          setCurrentPage={setPage}
          setItemsPerPage={setPerPage}
        />
      </section>
      {selectedOrder && (
        <OrderReceiptModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
        />
      )}
    </>
  );
};

export default AllOrder;
