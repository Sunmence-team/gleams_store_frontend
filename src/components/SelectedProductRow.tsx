import { formatterUtility } from "../helpers/formatterUtility";

interface SelectedProductRowProps {
  id: number;
  item: string;
  price: number;
  quantity: number;
  isPrinting: boolean;
  rowClassName?: string;
  descClassName?: string;
  qtyClassName?: string;
  priceClassName?: string;
}

const SelectedProductRow = ({
  item,
  quantity,
  price,
  isPrinting,
  rowClassName = "",
  descClassName = "",
  qtyClassName = "",
}: SelectedProductRowProps) => {
  const totalPrice = formatterUtility(Number(price) * Number(quantity));
  if (isPrinting) {
    return (
      <tr
        className={`border-b-2 flex items-center justify-between border-dashed print:border-black ${rowClassName}`}
      >
        <td className={`py-1 print:pr-1 ${descClassName}`}>
          <div className="text-[14px]">
            <span className="print:line-clamp-none capitalize print:break-all print:overflow-hidden print:whitespace-normal print:text-left">
              {item}
            </span>
            <h4 className="print:font-bold">{formatterUtility(Number(price))}</h4>
          </div>
        </td>
        <td className={`print:text-right print:px-0.5 ${qtyClassName}`}>
          <small className="print:text-[14px] inline-block w-full text-right">
            x{totalPrice}
          </small>
          <small className="print:text-[14px] inline-block w-full text-right">
            x{quantity}
          </small>
        </td>
      </tr>
    );
  }

  // Screen: Original flex layout
  return (
    <div className="flex items-center justify-between py-2 border-b border-b-black text-xs group hover:cursor-pointer transition-all duration-300 last:border-b-0 last:pb-0">
      <div className="flex flex-col items-start justify-between w-2/3">
        <p className="line-clamp-1 capitalize">{item}</p>
        <h4 className="w-1/3 text-start">{formatterUtility(Number(price))}</h4>
      </div>
      <div className="flex items-center gap-3">
        <small>{totalPrice}</small>
        <small>X{quantity}</small>
      </div>
    </div>
  );
};

export default SelectedProductRow;
