import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useUser } from "../hooks/useUser";

interface ProtectedRouteProps {
  children?: React.ReactNode;
  allowedRoles?: string[];
}

const ProtectedRoute = ({
  children,
  allowedRoles,
}: ProtectedRouteProps) => {
  const { isLoggedIn, loading, role } = useUser();

  if (loading) {
    return null;
  }

  if (!isLoggedIn) {
    return <Navigate to="/" replace />;
  }

  const normalizedRole = role?.toLowerCase();
  if (
    allowedRoles &&
    !allowedRoles.includes(normalizedRole ?? "")
  ) {
    const redirect =
      normalizedRole === "admin"
        ? "/dashboard/admin/overview"
        : ["staff", "rep", "receptionist", "sales_rep", "sales rep", "sales-rep"].includes(
              normalizedRole ?? "",
            )
          ? "/dashboard/staff/overview"
          : "/";
    return (
      <Navigate to={redirect} replace />
    );
  }

  return children ?? <Outlet />;
};

export default ProtectedRoute;
