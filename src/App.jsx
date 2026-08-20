import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";

import PublicLayout from "./components/PublicLayout";
import { RequireCustomer, RequireAdmin } from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Products from "./pages/Products";
import ProductDetail from "./pages/ProductDetail";
import Contact from "./pages/Contact";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";

import AccountLogin from "./pages/account/Login";
import AccountRegister from "./pages/account/Register";
import AccountLayout from "./pages/account/AccountLayout";
import AccountOrders from "./pages/account/Orders";
import AccountProfile from "./pages/account/Profile";

import AdminLogin from "./pages/admin/AdminLogin";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminProductsList from "./pages/admin/ProductsList";
import AdminProductForm from "./pages/admin/ProductForm";
import AdminProductTypes from "./pages/admin/ProductTypes";
import AdminSalesList from "./pages/admin/SalesList";
import AdminOrdersToShip from "./pages/admin/OrdersToShip";
import AdminCustomers from "./pages/admin/Customers";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Routes>
            {/* Sitio público */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/productos" element={<Products />} />
              <Route path="/productos/:slug" element={<ProductDetail />} />
              <Route path="/contacto" element={<Contact />} />
              <Route path="/carrito" element={<Cart />} />

              <Route path="/cuenta/ingresar" element={<AccountLogin />} />
              <Route path="/cuenta/registro" element={<AccountRegister />} />

              <Route
                path="/checkout"
                element={
                  <RequireCustomer>
                    <Checkout />
                  </RequireCustomer>
                }
              />

              <Route
                path="/cuenta"
                element={
                  <RequireCustomer>
                    <AccountLayout />
                  </RequireCustomer>
                }
              >
                <Route index element={<AccountOrders />} />
                <Route path="pedidos" element={<AccountOrders />} />
                <Route path="perfil" element={<AccountProfile />} />
              </Route>
            </Route>

            {/* Administración */}
            <Route path="/admin/ingresar" element={<AdminLogin />} />
            <Route
              path="/admin"
              element={
                <RequireAdmin>
                  <AdminLayout />
                </RequireAdmin>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route path="productos" element={<AdminProductsList />} />
              <Route path="productos/nuevo" element={<AdminProductForm />} />
              <Route path="productos/:id" element={<AdminProductForm />} />
              <Route path="productos/tipos" element={<AdminProductTypes />} />
              <Route path="ventas" element={<AdminSalesList />} />
              <Route path="ventas/por-enviar" element={<AdminOrdersToShip />} />
              <Route path="clientes" element={<AdminCustomers />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-2 bg-paper px-4 text-center">
      <p className="text-6xl">🔍</p>
      <h1 className="font-display text-2xl font-bold text-ink">Página no encontrada</h1>
      <a href="/" className="mt-2 text-brand underline">Volver al inicio</a>
    </div>
  );
}
