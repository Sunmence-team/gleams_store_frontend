import { FiDollarSign, FiShoppingBag, FiTrendingUp, FiUsers } from "react-icons/fi";
import OverviewCards from "../../components/cards/OverviewCards";
import SalesTrend from "../../components/cards/SalesTrend";
import ReusableTable from "../../utility/ReusableTable";
import { getErrorMessage } from "../../helpers/api";
import { formatterUtility } from "../../helpers/formatterUtility";
import { useUser } from "../../hooks/useUser";
import { useStats } from "../../hooks/useStats";
import type { TableColumnProps } from "../../lib/interfaces";
import type { RecentOrder } from "../../services/statsService";

const recentOrderColumns: TableColumnProps<RecentOrder>[] = [
  { key: "order_id", label: "Order ID" },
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

const amountValue = (value?: number) =>
  value === undefined ? "—" : formatterUtility(value);

const countValue = (value?: number) =>
  value === undefined ? "—" : value.toLocaleString("en-NG");

const Overview = () => {
  const { user } = useUser();
  const { data, isLoading, error } = useStats();
  const username = user?.username.toLowerCase();
  const ownSalesStats = data?.sales_reps?.leaderboard?.find(
    (rep) =>
      (user?.id !== undefined && rep.id === user.id) ||
      (username !== undefined && rep.username.toLowerCase() === username),
  );

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-gray-900">
          Sales Overview
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Your sales and processed orders at a glance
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
          {getErrorMessage(error, "Failed to load your dashboard statistics")}
        </div>
      ) : !data ? (
        <div className="rounded-2xl border border-primary/10 bg-white p-8 text-center text-sm text-tableHeading">
          No dashboard statistics are available.
        </div>
      ) : (
        <>
          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <OverviewCards
              title="Today's sales"
              value={amountValue(
                ownSalesStats?.sales_today ?? data.today?.total_sales_amount,
              )}
              icon={FiDollarSign}
            />
            <OverviewCards
              title="Orders today"
              value={countValue(
                ownSalesStats?.orders_today ?? data.today?.number_of_sales,
              )}
              icon={FiShoppingBag}
            />
            <OverviewCards
              title="Total sales"
              value={amountValue(
                ownSalesStats?.total_sales ?? data.overview?.total_sales_amount,
              )}
              icon={FiTrendingUp}
            />
            <OverviewCards
              title="Total orders"
              value={countValue(
                ownSalesStats?.total_orders ?? data.overview?.total_orders,
              )}
              icon={FiUsers}
            />
          </section>

          <SalesTrend days={data.sales_last_7_days} />

          <section className="rounded-2xl border border-primary/10 bg-white p-4">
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
