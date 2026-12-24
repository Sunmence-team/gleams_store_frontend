import Modal from "./Modal";
import { formatterUtility } from "../../helpers/formatterUtility";
import type { Order } from "../../services/orderService";

interface OrderReceiptModalProps {
  order: Order;
  onClose: () => void;
}

const OrderReceiptModal = ({ order, onClose }: OrderReceiptModalProps) => {
  const calculatedSubtotal = order.items.reduce(
    (total, item) => total + Number(item.item_price) * item.quantity,
    0,
  );
  const subtotal =
    order.subtotal === undefined ? calculatedSubtotal : Number(order.subtotal);
  const [date = "", time = ""] = order.created_at.replace("T", " ").split(" ");

  return (
    <Modal onClose={onClose} customMode>
      <div className="mx-auto max-w-lg bg-white rounded-xl shadow-md p-6">
        <div
          id="receipt-area"
          className="mx-auto w-full max-w-[76mm] bg-white p-3 text-black py-4"
        >
          <header className="border-b border-dashed border-black pb-3 text-center">
            <h2 className="text-lg font-bold">Gleams Store</h2>
            <p className="mt-1 text-xs">Order receipt</p>
          </header>

          <dl className="space-y-1 py-3 text-xs">
            <div className="flex justify-between gap-3">
              <dt>Order ID</dt>
              <dd className="font-semibold">{order.order_id}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt>Date</dt>
              <dd>{date}</dd>
            </div>
            {time && (
              <div className="flex justify-between gap-3">
                <dt>Time</dt>
                <dd>{time}</dd>
              </div>
            )}
            {order.sold_by && (
              <div className="flex justify-between gap-3">
                <dt>Issued by</dt>
                <dd>{order.sold_by}</dd>
              </div>
            )}
          </dl>

          <div className="border-y border-dashed border-black py-2">
            <div className="mb-2 flex justify-between text-xs font-semibold">
              <span>Items</span>
              <span>Total</span>
            </div>
            <ul className="space-y-2">
              {order.items.map((item, index) => (
                <li
                  key={`${order.order_id}-${item.product_name}-${index}`}
                  className="flex justify-between gap-3 text-xs"
                >
                  <span className="min-w-0">
                    <span className="block break-words">
                      {item.product_name}
                    </span>
                    <span>
                      {formatterUtility(Number(item.item_price))} ×{" "}
                      {item.quantity}
                    </span>
                  </span>
                  <span className="shrink-0">
                    {formatterUtility(Number(item.item_price) * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <dl className="space-y-1 border-b border-dashed border-black py-3 text-xs">
            <div className="flex justify-between gap-3">
              <dt>Subtotal</dt>
              <dd>{formatterUtility(subtotal)}</dd>
            </div>
            {order.coupon_code && (
              <div className="flex justify-between gap-3">
                <dt>Coupon</dt>
                <dd>{order.coupon_code}</dd>
              </div>
            )}
            <div className="flex justify-between gap-3">
              <dt>Discount</dt>
              <dd>{formatterUtility(Number(order.discount))}</dd>
            </div>
            <div className="flex justify-between gap-3 pt-1 text-sm font-bold">
              <dt>Total</dt>
              <dd>{formatterUtility(Number(order.total_amount))}</dd>
            </div>
          </dl>

          <p className="pt-3 text-center text-xs">Thank you for your visit!</p>
        </div>

        <div className="mt-4 flex justify-center items-center gap-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md bg-gray-200 px-4 py-2 text-sm font-medium text-black"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white"
          >
            Reprint receipt
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default OrderReceiptModal;
