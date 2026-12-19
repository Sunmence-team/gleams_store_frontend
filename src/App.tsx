import { Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";
import Login from "./pages/auth/Login";
import Home from "./pages/Home";
import TodayOrder from "./pages/rep/TodayOrder";
import StaffOverview from "./pages/rep/Overview";
import ManageProducts from "./pages/admin/ManageProducts";
import ManageCategories from "./pages/admin/ManageCategories";
import AllOrder from "./pages/admin/AllOrder";
import Overview from "./pages/admin/Overview";
import ManageSalesReps from "./pages/admin/ManageSalesReps";
import ManageCoupons from "./pages/admin/ManageCoupons";
import Layout from "./layout/Layout";
import ProtectedRoute from "./helpers/ProtectRoute";
import { useUser } from "./hooks/useUser";

const DashboardRedirect = () => {
  const { role } = useUser();
  const destination =
    role?.toLowerCase() === "admin"
      ? "/dashboard/admin/overview"
      : "/dashboard/staff/overview";

  return <Navigate to={destination} replace />;
};

function App() {
  return (
    <>
      <Toaster position="bottom-left" />
      <Routes>
        <Route index element={<Login />} />

        <Route path="/home" element={<Home />} />
        <Route path="/order" element={<Home />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardRedirect />} />
          <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
            <Route path="admin/overview" element={<Overview />} />
            <Route path="admin/products" element={<ManageProducts />} />
            <Route path="admin/categories" element={<ManageCategories />} />
            <Route
              path="admin/sales-reps"
              element={<ManageSalesReps />}
            />
            <Route path="admin/coupons" element={<ManageCoupons />} />
            <Route path="admin/orders" element={<AllOrder />} />
            
          </Route>
          <Route
            element={
              <ProtectedRoute
                allowedRoles={[
                  "staff",
                  "rep",
                  "receptionist",
                  "sales_rep",
                  "sales rep",
                  "sales-rep",
                ]}
              />
            }
          >
            <Route
              path="staff/overview"
              element={<StaffOverview />}
            />
            <Route path="staff/orders" element={<TodayOrder />} />
          </Route>
        </Route>

        <Route path="/history" element={<Navigate to="/dashboard/admin/orders" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
