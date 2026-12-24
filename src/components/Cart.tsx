import React, { useRef, useState } from "react";
import {
  // FaLocationDot,
  FaPhone,
} from "react-icons/fa6";
import SelectedProductRow from "./SelectedProductRow";
import { formatterUtility } from "../helpers/formatterUtility";
import { toast } from "sonner";
import { getErrorMessage } from "../helpers/api";
import { useCreateOrder } from "../hooks/useCreateOrder";
import { usePreviewOrder } from "../hooks/usePreviewOrder";
import type { OrderPreviewResponse } from "../services/orderService";

interface CartItem {
  id: number;
  items: string;
  price: number;
  quantity: number;
}

interface CartProps {
  cart: CartItem[];
  handleClearCart: () => void;
  handleIncreaseQuantity: (id: number) => void;
  handleDecreaseQuantity: (id: number) => void;
  handleRemoveFromCart: (id: number) => void;
}

interface User {
  username: string;
}

const Cart: React.FC<CartProps> = ({ cart, handleClearCart }) => {
  const receiptRef = useRef<HTMLDivElement | null>(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const [orderId, setOrderId] = useState<string>("");
  const [couponCode, setCouponCode] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState<number | null>(null);
  const [serverTotal, setServerTotal] = useState<number | null>(null);
  const [orderPreview, setOrderPreview] = useState<{
    key: string;
    data: OrderPreviewResponse;
  } | null>(null);
  const createOrderMutation = useCreateOrder();
  const previewOrderMutation = usePreviewOrder();
  const isProcessing = createOrderMutation.isPending;

  const date = new Date().toLocaleDateString();
  const time = new Date().toLocaleTimeString();

  const rawUser = localStorage.getItem("user");
  const user: User | null = rawUser ? JSON.parse(rawUser) : null;

  const subTotalPrice = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const normalizedCouponCode = couponCode.trim().toUpperCase();
  const previewKey =
    normalizedCouponCode && cart.length > 0
      ? JSON.stringify({
          coupon_code: normalizedCouponCode,
          items: cart.map((item) => ({
            product_id: item.id,
            quantity: item.quantity,
          })),
        })
      : "";
  const previewKeyRef = useRef(previewKey);
  previewKeyRef.current = previewKey;
  const currentPreview =
    orderPreview?.key === previewKey && previewKey ? orderPreview.data : null;
  const tax = 0;
  const orderTotal =
    serverTotal ??
    currentPreview?.total_amount ??
    (normalizedCouponCode ? null : subTotalPrice + tax);
  const displayedSubtotal = currentPreview?.subtotal ?? subTotalPrice;
  const displayedDiscount = currentPreview
    ? Number(currentPreview.discount)
    : appliedDiscount;

  React.useEffect(() => {
    setOrderPreview(null);
    previewOrderMutation.reset();
  }, [previewKey]);

  const resetOrder = () => {
    handleClearCart();
    setCouponCode("");
    setOrderId("");
    setAppliedDiscount(null);
    setServerTotal(null);
    setOrderPreview(null);
    previewOrderMutation.reset();
  };

  const handlePreviewOrder = async () => {
    if (normalizedCouponCode.length !== 6) {
      toast.error("Coupon codes must be exactly 6 characters.");
      return;
    }

    const requestKey = previewKey;
    try {
      const preview = await previewOrderMutation.mutateAsync({
        items: cart.map((item) => ({
          product_id: item.id,
          quantity: item.quantity,
        })),
        coupon_code: normalizedCouponCode,
      });

      if (previewKeyRef.current !== requestKey) {
        return;
      }

      setOrderPreview({ key: requestKey, data: preview });
    } catch (previewError) {
      setOrderPreview(null);
      toast.error(getErrorMessage(previewError, "Failed to validate coupon"));
    }
  };

  const handleConfirmAndPrint = async () => {
    if (cart.length === 0) {
      toast.error("Cart is empty. Please add items before confirming.");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Please login to complete your order");
      setTimeout(() => {
        window.location.href = "/";
      }, 1500);
      return;
    }

    if (normalizedCouponCode && normalizedCouponCode.length !== 6) {
      toast.error("Coupon codes must be exactly 6 characters.");
      return;
    }
    if (normalizedCouponCode && !currentPreview) {
      toast.error("Preview and apply the coupon before completing the order.");
      return;
    }

    const loadingToast = toast.loading("Processing order...");

    try {
      const orderResponse = await createOrderMutation.mutateAsync({
        items: cart.map((item) => ({
          product_id: item.id,
          quantity: item.quantity,
        })),
        coupon_code: normalizedCouponCode || null,
      });

      setOrderId(orderResponse?.order?.order_id ?? orderResponse?.order_id);
      const responseDiscount =
        orderResponse.order.discount === undefined ||
        orderResponse.order.discount === null
          ? null
          : Number(orderResponse.order.discount);
      setAppliedDiscount(
        responseDiscount !== null && Number.isFinite(responseDiscount)
          ? responseDiscount
          : null,
      );
      const responseTotal =
        orderResponse.order.total_amount === undefined ||
        orderResponse.order.total_amount === null
          ? null
          : Number(orderResponse.order.total_amount);
      setServerTotal(
        responseTotal !== null && Number.isFinite(responseTotal)
          ? responseTotal
          : null,
      );
      setIsPrinting(true);
      setTimeout(() => {
        toast.dismiss(loadingToast);
        window.print();
        setTimeout(() => {
          resetOrder();
          setIsPrinting(false);
        }, 500);
      }, 800);
    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error(getErrorMessage(error, "Failed to process order"));
    }
  };

  return (
    <div
      id="receipt-area"
      ref={receiptRef}
      className={`${
        isPrinting ? "print:w-[56mm] print:px-0 print:pb-4" : "w-full p-2"
      } font-bold relative z-2 bg-white overflow-hidden rounded-lg`}
    >
      {/* Background watermark
      <div className="absolute inset-0 -z-1 flex flex-col items-center justify-center opacity-10 print:opacity-25">
        <h3 className="text-5xl font-extrabold opacity-75 print:opacity-70 text-center">
          Gleams Store
        </h3>
      </div> */}

      <div className={`space-y-4`}>
        {/* Header */}
        <div
          className={`receipt-top flex gap-2 items-center justify-center text-center text-black border-b border-dashed ${isPrinting ? "border-t border-t-black/10 pb-4 !pt-2" : "pb-6"}`}
        >
          <h4 className="text-lg font-semibold text-start leading-4">
            Gleams Store
          </h4>
        </div>

        {/* Date and time */}
        <div
          className={`${
            isPrinting ? "text-[10px]" : "text-xs"
          } flex items-center justify-between text-black`}
        >
          <span>Date: {date}</span>
          <span>Time: {time}</span>
        </div>

        <span className="text-xs block">
          Issued By: <span className="capitalize">{user?.username}</span>
        </span>
        {orderId && (
          <span className="text-xs block">
            Order Id: <span className="uppercase">{orderId}</span>
          </span>
        )}

        {/* Product List */}
        <div className="space-y-2 mt-2">
          <div className="flex items-center justify-between">
            <h6 className={`${isPrinting ? "text-xs" : "text-sm"}`}>
              Selections
            </h6>
            {isPrinting && <span className={`text-xs`}>Prices</span>}
            {!isPrinting && !isProcessing && cart.length > 0 && (
              <button
                title="Clear cart"
                type="button"
                className="border border-black text-xs cursor-pointer px-4 py-1 rounded"
                onClick={resetOrder}
              >
                Clear
              </button>
            )}
          </div>

          <ul
            className={`text-xs flex flex-col gap-1 ${
              !isPrinting && "max-h-[200px] overflow-y-auto"
            }`}
          >
            {cart.length === 0 ? (
              <li className="text-center text-black/60 py-2 text-xs">
                Cart is empty. Add some products!
              </li>
            ) : (
              cart.map((selectedProduct) => (
                <SelectedProductRow
                  key={selectedProduct.id}
                  id={selectedProduct.id}
                  item={selectedProduct.items}
                  price={selectedProduct.price}
                  quantity={selectedProduct.quantity}
                  isPrinting={isPrinting}
                />
              ))
            )}
          </ul>
        </div>

        {/* Totals */}
        <div
          className={`py-2 ${
            isPrinting ? "text-[12px]" : "text-xs"
          } border-y border-dashed space-y-1`}
        >
          <li className="flex items-center justify-between">
            <span className={`${isPrinting ? "text-[10px]" : "text-[10px]"}`}>
              Sub Total
            </span>
            <span>{formatterUtility(displayedSubtotal)}</span>
          </li>
          <li className="flex items-center justify-between">
            <span className={`${isPrinting ? "text-[10px]" : "text-[10px]"}`}>
              VAT (0%)
            </span>
            <span>{formatterUtility(tax)}</span>
          </li>
          <li className="flex items-center justify-between">
            <span className="text-[10px]">Coupon Code</span>
            <span>{(currentPreview?.coupon_code ?? couponCode) || "—"}</span>
          </li>
          {(isPrinting || currentPreview) && displayedDiscount !== null && (
            <li className="flex items-center justify-between">
              <span className="text-[10px]">Discount</span>
              <span>{formatterUtility(displayedDiscount)}</span>
            </li>
          )}
        </div>

        {!isPrinting && (
          <div className="space-y-1">
            <label
              htmlFor="couponCode"
              className="block text-xs font-medium text-slate-700"
            >
              Coupon code{" "}
              <span className="font-normal text-slate-500">
                (optional, 6 characters)
              </span>
            </label>
            <input
              id="couponCode"
              name="coupon_code"
              type="text"
              value={couponCode}
              maxLength={6}
              autoComplete="off"
              disabled={
                isProcessing ||
                previewOrderMutation.isPending ||
                cart.length === 0
              }
              onChange={(event) =>
                setCouponCode(event.target.value.toUpperCase().slice(0, 6))
              }
              className="h-10 w-full rounded-md border border-black/30 px-3 text-xs uppercase outline-none focus:border-primary disabled:bg-slate-100 disabled:opacity-25 disabled:cursor-not-allowed"
              placeholder="Enter a 6-character coupon"
            />
            <p className="text-right text-[10px] text-slate-500">
              {couponCode.length}/6
            </p>
            {normalizedCouponCode.length === 6 && !currentPreview && (
              <button
                type="button"
                onClick={() => void handlePreviewOrder()}
                disabled={
                  isProcessing ||
                  previewOrderMutation.isPending ||
                  cart.length === 0
                }
                className="w-full rounded-md border border-primary px-3 h-10 text-xs font-medium text-primary transition hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {previewOrderMutation.isPending
                  ? "Checking coupon..."
                  : "Apply coupon"}
              </button>
            )}
            {normalizedCouponCode.length === 6 &&
              previewOrderMutation.error &&
              !currentPreview && (
                <p role="alert" className="text-xs text-red-600 text-center">
                  {getErrorMessage(
                    previewOrderMutation.error,
                    "Could not validate this coupon",
                  )}
                </p>
              )}
            {currentPreview && (
              <p className="text-xs font-medium text-green-700">
                Coupon applied. You save{" "}
                {formatterUtility(Number(currentPreview.discount))}.
              </p>
            )}
          </div>
        )}

        {/* Grand Total */}
        <div
          className={`pb-2 ${
            isPrinting ? "text-[12px]" : "text-xs"
          } border-b border-dashed`}
        >
          <li className="flex items-center justify-between text-pryClr">
            <span>Total</span>
            <h4>
              {orderTotal === null
                ? "Calculated at checkout"
                : formatterUtility(orderTotal)}
            </h4>
          </li>
        </div>

        {/* Footer */}
        <div
          className={`receipt-bottom text-[10px] ${
            isPrinting && "border-b !h-[25mm]"
          }`}
        >
          <div
            className={`${
              isPrinting ? "flex-col" : "flex-row"
            } flex items-center justify-between`}
          >
            <h6 className={`${isPrinting ? "text-[8px]" : ""}`}>
              Thank you for your visit!
            </h6>
            <small className={`${isPrinting ? "text-[8px]" : "text-[6px]"}`}>
              Please keep the receipts for your records
            </small>
          </div>

          <div
            className={`flex gap-2 justify-center items-center mt-2 ${
              isPrinting ? "text-xs" : "text-sm"
            }`}
          >
            <FaPhone size={12} />
            <small className="leading-2 max-w-3/5">+234 907 408 2677</small>
          </div>
          {/* <div
            className={`flex gap-2 justify-center items-center mt-2 ${
              isPrinting ? "text-xs" : "text-sm"
            }`}
          >
            <FaLocationDot size={12} />
            <small className="leading-3 max-w-3/4 text-center">
              Gleams Stores
            </small>
          </div> */}
        </div>
      </div>

      {/* Confirm Button */}
      {!isPrinting && !isProcessing && cart.length > 0 && (
        <div className="text-center">
          <button
            title="Finish Order"
            type="button"
            disabled={
              isProcessing ||
              previewOrderMutation.isPending ||
              (Boolean(normalizedCouponCode) && !currentPreview)
            }
            className="bg-primary text-white mt-4 px-4 py-2 cursor-pointer rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={handleConfirmAndPrint}
          >
            {isProcessing
              ? "Processing..."
              : normalizedCouponCode && !currentPreview
                ? "Apply coupon to continue"
                : "Confirm and Print"}
          </button>
        </div>
      )}
    </div>
  );
};

export default Cart;
