import { HiBars3 } from "react-icons/hi2";
import { useUser } from "../../hooks/useUser";

interface TopNavProps {
  onMenuClick: () => void;
}

const TopNav = ({ onMenuClick }: TopNavProps) => {
  const { user, role } = useUser();

  return (
    <div className="flex h-16 items-center justify-between gap-4">
      <button
        type="button"
        aria-label="Open navigation menu"
        className="rounded-md p-2 ps-0 text-gray-700 hover:bg-gray-100 lg:hidden"
        onClick={onMenuClick}
      >
        <HiBars3 size={22} />
      </button>

      <div className="hidden items-center gap-2 md:flex" />

      <div className="ml-auto flex items-center gap-4">
        <div className="text-right">
          <p className="text-sm font-medium text-gray-900">
            {user?.name ?? user?.username ?? "User"}
          </p>
          <p className="text-xs capitalize text-gray-500">{role ?? "Staff"}</p>
        </div>
      </div>
    </div>
  );
};

export default TopNav;
