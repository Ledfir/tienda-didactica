import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function RequireCustomer({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <FullscreenLoader />;
  if (!user) return <Navigate to="/cuenta/ingresar" state={{ from: location }} replace />;
  return children;
}

export function RequireAdmin({ children }) {
  const { user, profile, loading } = useAuth();
  const location = useLocation();

  if (loading) return <FullscreenLoader />;
  if (!user) return <Navigate to="/admin/ingresar" state={{ from: location }} replace />;
  if (profile?.role !== "admin") return <Navigate to="/admin/ingresar" replace />;
  return children;
}

function FullscreenLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand/20 border-t-brand" />
    </div>
  );
}
