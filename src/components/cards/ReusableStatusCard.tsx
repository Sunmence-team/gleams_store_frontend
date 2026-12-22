import { formatUnderScores } from "../../helpers/formatterUtility";
import type { StatusTypes } from "../../lib/interfaces";

const ReusableStatusCard = ({
  currentStatus,
  displayText,
}: {
  currentStatus: StatusTypes;
  displayText?: string;
}) => {
  const statusStyles = {
    // Blue guys
    low: "bg-[#E3EFFE] text-[#025FD6]",

    // Purple guys
    active: "bg-[#6633992a] text-[#663399]",

    // Yellow guys
    pending: "bg-[#F9DF75]/25 text-[#B59201]",

    // Green guys
    success: "bg-[#94F975]/25 text-[#1A8701]",

    // Red guys
    failed: "bg-[#F6E7E6] text-[#A80B00]",
    
    // Gray Guys
    all: "bg-gray-100 text-gray-500",
  };

  const finalDisplayText = displayText ? displayText : currentStatus;

  return (
    <div
      className={`px-2 py-0.5 rounded-full inline-flex border ${statusStyles[currentStatus]}`}
    >
      <span className="text-[10px] font-bold">
        {formatUnderScores(finalDisplayText, true)}
      </span>
    </div>
  );
};

export default ReusableStatusCard;