import type { Dispatch, SetStateAction } from "react";
import { NavLink, Link } from "react-router-dom";
import { FiLogOut } from "react-icons/fi";
import { FaStore } from "react-icons/fa";
import { navItems } from "../../lib/navItems";
import { useUser } from "../../hooks/useUser";

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: Dispatch<SetStateAction<boolean>>;
}

const Sidebar = ({ isOpen, setIsOpen }: SidebarProps) => {
  const { role, logout } = useUser();
  const normalizedRole = role?.toLowerCase();
  const filteredItems = navItems.filter((item) =>
    item.roles.includes(normalizedRole ?? ""),
  );

  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          className="fixed inset-0 z-30 bg-primary/40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex lg:w-[20%] md:w-1/2 w-full shrink-0 flex-col border-r border-gray-200 bg-primary rounded-2xl transition-transform lg:sticky lg:top-0 lg:h-full lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Link
          to="/order"
          className="flex h-16 items-center justify-center gap-3 border-b border-secondary/40 px-5"
          onClick={() => setIsOpen(false)}
        >
          <span className="text-xl font-bold text-secondary">Gleams</span>
        </Link>

        <nav className="flex-1 flex flex-col gap-2 overflow-y-auto p-3">
          {filteredItems.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              onClick={() => setIsOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition ${
                  isActive
                    ? "bg-secondary font-semibold text-primary"
                    : "text-white hover:text-primary hover:bg-secondary"
                }`
              }
            >
              <Icon size={17} />
              <span>{name}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-secondary/40 p-3">
          <Link
            to="/order"
            className="mb-2 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-white hover:text-primary hover:bg-secondary"
            onClick={() => setIsOpen(false)}
          >
            <FaStore size={17} aria-hidden="true" />
            <span>Buyer order entry</span>
          </Link>
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-white hover:bg-tertiary cursor-pointer"
          >
            <FiLogOut size={17} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
