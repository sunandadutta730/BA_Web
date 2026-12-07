import { useEffect, useState } from "react";
import Header from "./components/header.jsx";
import ManageProducts from "./pages/manageproducts.jsx";
import ManageOrders from "./pages/manageorders.jsx";
import ManageUsers from "./pages/manageusers.jsx";
import AdminLogin from "./pages/adminlogin.jsx";
import { supabase, supabaseConfigured } from "./services/supabase.js";
import {
  deleteAdminProduct,
  fetchAdminCustomers,
  fetchAdminOrders,
  fetchAdminProducts,
  saveAdminProduct,
  updateAdminOrderStatus,
} from "./services/api.jsx";

export default function App() {
  const [adminUser, setAdminUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [currentSection, setCurrentSection] = useState("products");
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState("");

  useEffect(() => {
    if (!supabaseConfigured || !supabase) {
      setAuthLoading(false);
      return undefined;
    }
    let mounted = true;

    async function restoreAdminSession() {
      const { data, error } = await supabase.auth.getSession();
      if (error) {
        if (mounted) setAuthError(error.message);
        return;
      }
      const user = data.session?.user;
      if (!user) return;
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();
      if (profileError || profile?.role !== "admin") {
        await supabase.auth.signOut();
        if (mounted) setAuthError(profileError?.message || "This account does not have admin access.");
        return;
      }
      if (mounted) setAdminUser(user);
    }

    restoreAdminSession()
      .catch((error) => { if (mounted) setAuthError(error.message); })
      .finally(() => { if (mounted) setAuthLoading(false); });

    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!adminUser || !supabase) return undefined;
    let mounted = true;
    setDataLoading(true);
    setDataError("");

    const load = currentSection === "products"
      ? fetchAdminProducts().then((data) => { if (mounted) setProducts(data); })
      : currentSection === "orders"
        ? fetchAdminOrders().then((data) => { if (mounted) setOrders(data); })
        : fetchAdminCustomers().then((data) => { if (mounted) setCustomers(data); });

    load.catch((error) => {
      if (mounted) setDataError(error.message || "Could not load admin data.");
    }).finally(() => {
      if (mounted) setDataLoading(false);
    });

    return () => { mounted = false; };
  }, [adminUser, currentSection]);

  async function saveProduct(product) {
    const saved = await saveAdminProduct(product);
    setProducts((current) => product.id
      ? current.map((item) => item.id === saved.id ? saved : item)
      : [...current, saved]);
    return saved;
  }

  async function deleteProduct(productId) {
    await deleteAdminProduct(productId);
    setProducts((current) => current.filter((product) => product.id !== productId));
  }

  async function changeOrderStatus(orderId, status) {
    try {
      await updateAdminOrderStatus(orderId, status);
      setOrders((current) => current.map((order) => order.id === orderId ? { ...order, status } : order));
    } catch (error) {
      setDataError(error.message);
    }
  }

  async function signOut() {
    if (supabase) await supabase.auth.signOut();
    setAdminUser(null);
    setCurrentSection("products");
  }

  if (authLoading) {
    return <main className="grid min-h-screen place-items-center bg-[#f8f7f3] text-sm text-[#77746e]">Checking admin session…</main>;
  }

  if (!adminUser) {
    return <AdminLogin onAuthenticated={(user) => { setAuthError(""); setAdminUser(user); }} initialMessage={authError} />;
  }

  return (
    <div className="min-h-screen bg-[#f8f7f3] text-[#191916]">
      <Header onSignOut={signOut} currentSection={currentSection} onNavigate={setCurrentSection} />
      {dataError && <p role="alert" className="mx-auto mt-5 max-w-[1348px] border border-[#e6c7c3] bg-[#fff8f7] px-4 py-3 text-xs text-[#9c2f26]">{dataError}</p>}
      {currentSection === "products" && <ManageProducts products={products} loading={dataLoading} onSave={saveProduct} onDelete={deleteProduct} />}
      {currentSection === "orders" && <ManageOrders orders={orders} loading={dataLoading} onStatusChange={changeOrderStatus} />}
      {currentSection === "customers" && <ManageUsers users={customers} loading={dataLoading} />}
    </div>
  );
}
