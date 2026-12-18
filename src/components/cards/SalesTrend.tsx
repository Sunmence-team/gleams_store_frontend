import { formatterUtility } from "../../helpers/formatterUtility";
import type { SalesDay } from "../../services/statsService";

interface SalesTrendProps {
  days?: SalesDay[];
}

const SalesTrend = ({ days = [] }: SalesTrendProps) => {
  const maxAmount = Math.max(
    0,
    ...days.map((day) => (Number.isFinite(day.amount) ? day.amount : 0)),
  );

  return (
    <section className="rounded-2xl border border-primary/10 bg-white shadow-sm p-5">
      <div className="mb-5">
        <h2 className="text-base font-semibold text-tableData">
          Sales in the last 7 days
        </h2>
        <p className="mt-1 text-sm text-tableHeading">
          Daily order totals and sales amount
        </p>
      </div>
      {days.length === 0 ? (
        <p className="py-8 text-center text-sm text-tableHeading">
          No recent sales data available.
        </p>
      ) : (
        <div className="grid min-h-48 grid-cols-7 items-end gap-2 sm:gap-4">
          {days.map((day) => {
            const height =
              maxAmount > 0
                ? Math.max(6, (day.amount / maxAmount) * 100)
                : 6;

            return (
              <div
                key={day.date}
                className="flex h-full min-w-0 flex-col items-center justify-end gap-2"
                title={`${day.date}: ${day.orders} orders, ${formatterUtility(day.amount)}`}
              >
                <span className="hidden text-center text-[10px] text-tableHeading sm:block">
                  {formatterUtility(day.amount)}
                </span>
                <div className="flex h-28 w-full items-end rounded-t bg-secondary/60">
                  <div
                    className="w-full rounded-t bg-primary transition-all"
                    style={{ height: `${height}%` }}
                    role="img"
                    aria-label={`${day.day}: ${formatterUtility(day.amount)} from ${day.orders} orders`}
                  />
                </div>
                <span className="text-xs font-medium text-tableHeading">
                  {day.day}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default SalesTrend;
