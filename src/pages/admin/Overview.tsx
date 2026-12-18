import { FiDollarSign, FiPackage, FiShoppingBag, FiTrendingUp } from "react-icons/fi";
import { formatterUtility } from "../../helpers/formatterUtility";
import { getErrorMessage } from "../../helpers/api";
import { useStats } from "../../hooks/useStats";
import type { TableColumnProps } from "../../lib/interfaces";
import OverviewCards from "../../components/cards/OverviewCards";
import SalesTrend from "../../components/cards/SalesTrend";
import ReusableTable from "../../utility/ReusableTable";
import type { RecentOrder, TopProduct } from "../../services/statsService";

const recentOrderColumns: TableColumnProps<RecentOrder>[] = [
  { key: "order_id", label: "Order ID" },
  { key: "sold_by", label: "Processed by" },
  {
    key: "items_count",
    label: "Items",
    render: (order) => order.items_count.toLocaleString("en-NG"),
  },
  {
    key: "total_amount",
    label: "Total",
    render: (order) => formatterUtility(order.total_amount),
  },
  { key: "created_at", label: "Date" },
];

const topProductColumns: TableColumnProps<TopProduct>[] = [
  { key: "product_name", label: "Product" },
  {
    key: "quantity_sold",
    label: "Units sold",
    render: (product) => product.quantity_sold.toLocaleString("en-NG"),
  },
  {
    key: "revenue",
    label: "Revenue",
    render: (product) => formatterUtility(product.revenue),
  },
];

const amountValue = (value?: number) =>
  value === undefined ? "—" : formatterUtility(value);

const countValue = (value?: number) =>
  value === undefined ? "—" : value.toLocaleString("en-NG");

const Overview = () => {
  const { data, isLoading, error } = useStats();

  return (
    <div className="space-y-2">
      <header>
        <h1 className="text-2xl font-semibold text-gray-900">Admin Overview</h1>
        <p className="mt-1 text-sm text-gray-500">
          Sales, orders, and inventory at a glance
        </p>
      </header>

      {isLoading ? (
        <div className="rounded-2xl border border-primary/10 bg-white p-8 text-center text-sm text-tableHeading">
          Loading overview...
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {getErrorMessage(error, "Failed to load dashboard statistics")}
        </div>
      ) : !data ? (
        <div className="rounded-2xl border border-primary/10 bg-white p-8 text-center text-sm text-tableHeading">
          No dashboard statistics are available.
        </div>
      ) : (
        <>
          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4 mb-6">
            <OverviewCards
              title="Total sales"
              value={amountValue(data.overview?.total_sales_amount)}
              icon={FiDollarSign}
            />
            <OverviewCards
              title="Total orders"
              value={countValue(data.overview?.total_orders)}
              icon={FiShoppingBag}
            />
            <OverviewCards
              title="Items sold"
              value={countValue(data.overview?.total_items_sold)}
              icon={FiPackage}
            />
            <OverviewCards
              title="Today's sales"
              value={amountValue(data.today?.total_sales_amount)}
              icon={FiTrendingUp}
            />
          </section>

          <section className="grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,1fr)] mb-6">
            <SalesTrend days={data.sales_last_7_days} />

            <div className="rounded-2xl border border-primary/10 bg-white shadow-sm p-5">
              <h2 className="text-base font-semibold text-tableData">
                Inventory
              </h2>
              <p className="mt-1 text-sm text-tableHeading">
                Current stock overview
              </p>
              <dl className="mt-5 grid grid-cols-2 gap-4">
                <div>
                  <dt className="text-xs text-tableHeading">Products</dt>
                  <dd className="mt-1 text-lg font-semibold text-tableData">
                    {countValue(data.inventory?.total_products)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-tableHeading">Units in stock</dt>
                  <dd className="mt-1 text-lg font-semibold text-tableData">
                    {countValue(data.inventory?.units_in_stock)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-tableHeading">Low stock</dt>
                  <dd className="mt-1 text-lg font-semibold text-amber-700">
                    {countValue(data.inventory?.low_stock_count)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-tableHeading">Out of stock</dt>
                  <dd className="mt-1 text-lg font-semibold text-red-700">
                    {countValue(data.inventory?.out_of_stock)}
                  </dd>
                </div>
                <div className="col-span-2 border-t border-primary/10 pt-3">
                  <dt className="text-xs text-tableHeading">Stock value</dt>
                  <dd className="mt-1 text-lg font-semibold text-tableData">
                    {amountValue(data.inventory?.stock_value)}
                  </dd>
                </div>
              </dl>
            </div>
          </section>

          <section className="rounded-2xl border border-primary/10 bg-white shadow-sm p-4 mb-6">
            <h2 className="mb-3 text-base font-semibold text-tableData">
              Top products
            </h2>
            <ReusableTable
              columns={topProductColumns}
              data={data.top_products ?? []}
              isLoading={false}
              error={null}
              hasPagination={false}
              hasSerialNo={false}
            />
          </section>

          <section className="rounded-2xl border border-primary/10 bg-white shadow-sm p-4 mb-6">
            <h2 className="mb-3 text-base font-semibold text-tableData">
              Recent orders
            </h2>
            <ReusableTable
              columns={recentOrderColumns}
              data={data.recent_orders ?? []}
              isLoading={false}
              error={null}
              hasPagination={false}
              hasSerialNo={false}
            />
          </section>
        </>
      )}
    </div>
  );
};

export default Overview;
