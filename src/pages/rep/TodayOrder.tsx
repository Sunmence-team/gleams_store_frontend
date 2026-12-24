import { useEffect, useState } from "react";
import { toast } from "sonner";
import { getErrorMessage, default as api } from "../../helpers/api";
import { formatterUtility } from "../../helpers/formatterUtility";
import type { TableColumnProps } from "../../lib/interfaces";
import type { Order } from "../../services/orderService";
import ReusableTable from "../../utility/ReusableTable";
import ActionCell from "../../components/ui/ActionCell";
import OrderReceiptModal from "../../components/modals/OrderReceiptModal";

interface TodayOrdersData {
  message: string;
  total_items_sold: number;
  total_amount_today: number;
  orders: Order[];
}

const TodayOrder = () => {
  const [orderData, setOrderData] = useState<TodayOrdersData>();
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const orderColumns: TableColumnProps<Order>[] = [
    { key: "order_id", label: "Order ID" },
    { key: "sold_by", label: "Processed by" },
    {
      key: "items",
      label: "Items",
      render: (order) => (
        <div className="space-y-1">
          {order.items.map((item, index) => (
            <div key={`${order.order_id}-${item.product_name}-${index}`}>
              {item.product_name} × {item.quantity}
            </div>
          ))}
        </div>
      ),
    },
    {
      key: "subtotal",
      label: "Subtotal",
      render: (order) => formatterUtility(Number(order.subtotal)),
    },
    {
      key: "coupon_code",
      label: "Coupon",
      render: (order) => order.coupon_code ?? "—",
    },
    {
      key: "discount",
      label: "Discount",
      render: (order) => formatterUtility(Number(order.discount)),
    },
    {
      key: "total_amount",
      label: "Total",
      render: (order) => formatterUtility(Number(order.total_amount)),
    },
    {
      key: "created_at",
      label: "Date",
      render: (order) => order.created_at,
    },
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
    let active = true;

    const fetchTodayOrders = async () => {
      setOrdersLoading(true);
      setError(null);
      try {
        const { data } = await api.get<TodayOrdersData>("/api/todayorder");
        if (active) setOrderData(data);
      } catch (requestError) {
        if (!active) return;
        setError(requestError);
        toast.error(getErrorMessage(requestError, "Failed to load today's orders"));
      } finally {
        if (active) setOrdersLoading(false);
      }
    };

    void fetchTodayOrders();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-gray-900">
          Orders Processed
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Summary of orders processed today.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-primary/10 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-tableHeading">
            Items Sold Today
          </p>
          <p className="mt-2 text-3xl font-semibold text-tableData">
            {orderData?.total_items_sold?.toLocaleString("en-NG") ?? "—"}
          </p>
        </div>
        <div className="rounded-2xl border border-primary/10 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-tableHeading">
            Today's Sales
          </p>
          <p className="mt-2 text-3xl font-semibold text-tableData">
            {orderData
              ? formatterUtility(Number(orderData.total_amount_today))
              : "—"}
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-primary/10 bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-base font-semibold text-tableData">
          Today's Orders
        </h2>
        <ReusableTable
          columns={orderColumns}
          data={orderData?.orders ?? []}
          isLoading={ordersLoading}
          error={
            error
              ? getErrorMessage(error, "Failed to load today's orders")
              : null
          }
          hasPagination={false}
          hasSerialNo={false}
        />
      </section>
      {selectedOrder && (
        <OrderReceiptModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
        />
      )}
    </div>
  );
};

export default TodayOrder;
