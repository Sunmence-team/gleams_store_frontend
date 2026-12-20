import type { IconType } from "react-icons";
import {
  FaBoxOpen,
  FaChartLine,
  FaClipboardList,
  FaTags,
  FaTicketAlt,
  FaUsers,
} from "react-icons/fa";

interface NavItem {
  name: string;
  path: string;
  roles: string[];
  icon: IconType;
}

export const navItems: NavItem[] = [
  {
    name: "Overview",
    path: "/dashboard/admin/overview",
    roles: ["admin"],
    icon: FaChartLine,
  },
  {
    name: "Manage Products",
    path: "/dashboard/admin/products",
    roles: ["admin"],
    icon: FaBoxOpen,
  },
  {
    name: "Manage Categories",
    path: "/dashboard/admin/categories",
    roles: ["admin"],
    icon: FaTags,
  },
  {
    name: "Manage Sales Reps",
    path: "/dashboard/admin/sales-reps",
    roles: ["admin"],
    icon: FaUsers,
  },
  {
    name: "Manage Coupons",
    path: "/dashboard/admin/coupons",
    roles: ["admin"],
    icon: FaTicketAlt,
  },
  {
    name: "Manage Orders",
    path: "/dashboard/admin/orders",
    roles: ["admin"],
    icon: FaClipboardList,
  },
  {
    name: "Overview",
    path: "/dashboard/staff/overview",
    roles: [
      "staff",
      "rep",
      "receptionist",
      "sales_rep",
      "sales rep",
      "sales-rep",
    ],
    icon: FaChartLine,
  },
  {
    name: "Orders Processed",
    path: "/dashboard/staff/orders",
    roles: [
      "staff",
      "rep",
      "receptionist",
      "sales_rep",
      "sales rep",
      "sales-rep",
    ],
    icon: FaClipboardList,
  },
];
