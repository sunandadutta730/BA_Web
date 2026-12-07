import { useEffect, useState } from "react";
import { fetchCustomerOrders, fetchCustomerProfile, fetchDefaultAddress, saveDefaultAddress, updateCustomerName } from "../services/api.jsx";
import { supabase, supabaseConfigured } from "../services/supabase.js";

const emptyAddress = {
  recipient_name: "",
  line1: "",
  line2: "",
  city: "",
  region: "",
  postal_code: "",
  country: "India",
};

function formatAddress(address) {
  if (!address) return "No shipping address saved";
  return [address.line1, address.line2, address.city, address.region, address.postal_code, address.country]
    .filter(Boolean)
    .join(", ");
}

export default function Profile({ user, onSignIn }) {
  const [profile, setProfile] = useState(null);
  const [address, setAddress] = useState(null);
  const [draftAddress, setDraftAddress] = useState(emptyAddress);
  const [orders, setOrders] = useState([]);
  const [editingAddress, setEditingAddress] = useState(false);
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!user || !supabase) {
      setLoading(false);
      return undefined;
    }
    let mounted = true;
    setLoading(true);
    Promise.all([
      fetchCustomerProfile(user.id),
      fetchDefaultAddress(user.id),
      fetchCustomerOrders(user.id),
    ]).then(([nextProfile, nextAddress, nextOrders]) => {
      if (!mounted) return;
      setProfile(nextProfile);
      setAddress(nextAddress);
      setDraftAddress(nextAddress ?? { ...emptyAddress, recipient_name: nextProfile.full_name });
      setOrders(nextOrders);
      setError("");
    }).catch((loadError) => {
      if (mounted) setError(loadError.message);
    }).finally(() => {
      if (mounted) setLoading(false);
    });
    return () => { mounted = false; };
  }, [user]);

  async function saveAddress(event) {
    event.preventDefault();
    if (!user || !supabase) return;
    setSaving(true);
    setError("");
    try {
      const savedAddress = await saveDefaultAddress(user.id, draftAddress);
      setAddress(savedAddress);
      setEditingAddress(false);
      setNotice("Shipping address saved.");
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  async function saveName(event) {
    event.preventDefault();
    if (!user || !supabase || !profile) return;
    const fullName = event.currentTarget.elements.fullName.value.trim();
    if (!fullName) return;
    try {
      const updatedProfile = await updateCustomerName(user.id, fullName);
      setProfile(updatedProfile);
      setNotice("Name saved.");
    } catch (saveError) {
      setError(saveError.message);
    }
  }

  if (!user) {
    return (
      <main className="mx-auto flex min-h-[55vh] max-w-[660px] flex-col items-start justify-center px-5 py-12">
        <h1 className="text-2xl font-semibold">Your profile</h1>
        <p className="mt-2 text-sm text-[#77746e]">Sign in to view your account details and order history.</p>
        <button type="button" onClick={onSignIn} className="mt-5 bg-[#191916] px-5 py-3 text-sm text-white">Sign in</button>
      </main>
    );
  }

  const fullName = profile?.full_name || user.user_metadata?.full_name || "Fieldstore customer";
  const initials = fullName.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

  return (
    <main className="mx-auto min-h-[calc(100vh-56px)] max-w-[660px] px-5 pb-14 pt-9 sm:pt-10">
      <section className="mb-8 flex items-center gap-4" aria-labelledby="profile-name">
        <div className="grid size-[54px] shrink-0 place-items-center bg-[#e8ece5] text-lg font-medium text-[#20231f]" aria-hidden="true">{initials}</div>
        <div>
          <h1 id="profile-name" className="text-xl font-semibold leading-6 tracking-[-0.02em]">{fullName}</h1>
          <p className="mt-1 text-xs text-[#77746e]">{profile?.email || user.email}</p>
        </div>
      </section>

      {loading && <p className="mb-4 text-xs text-[#77746e]">Loading your account…</p>}
      {error && <p role="alert" className="mb-4 border border-[#e6c7c3] bg-[#fff8f7] px-4 py-3 text-xs text-[#9c2f26]">{error}</p>}
      {notice && <p role="status" className="mb-4 text-xs text-[#526b55]">{notice}</p>}

      <section aria-labelledby="account-heading">
        <h2 id="account-heading" className="mb-3 text-xs font-semibold uppercase tracking-[0.04em]">Account details</h2>
        <div className="border border-[#e1ded6] bg-white">
          <form onSubmit={saveName} className="flex min-h-[42px] items-center justify-between gap-4 border-b border-[#e1ded6] px-4 py-2.5 text-xs">
            <label htmlFor="profile-full-name" className="text-[#77746e]">Full name</label>
            <div className="flex items-center gap-2">
              <input id="profile-full-name" name="fullName" defaultValue={fullName} required className="w-full max-w-[220px] bg-transparent text-right font-medium outline-none focus:border-b focus:border-[#77746e]" />
              <button type="submit" className="font-medium underline underline-offset-2">Save</button>
            </div>
          </form>
          <div className="flex min-h-[42px] items-center justify-between gap-4 border-b border-[#e1ded6] px-4 py-2.5 text-xs">
            <span className="text-[#77746e]">Email</span>
            <span className="break-all text-right font-medium">{profile?.email || user.email}</span>
          </div>
          <div className="flex min-h-[42px] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2.5 text-xs">
            <span className="text-[#77746e]">Shipping address</span>
            {editingAddress ? (
              <form onSubmit={saveAddress} className="grid w-full gap-2 sm:max-w-[390px]">
                <input aria-label="Address line 1" required placeholder="Address line 1" value={draftAddress.line1} onChange={(event) => setDraftAddress({ ...draftAddress, line1: event.target.value })} className="border border-[#e1ded6] px-2 py-2 outline-none focus:border-[#77746e]" />
                <input aria-label="Address line 2" placeholder="Address line 2 (optional)" value={draftAddress.line2} onChange={(event) => setDraftAddress({ ...draftAddress, line2: event.target.value })} className="border border-[#e1ded6] px-2 py-2 outline-none focus:border-[#77746e]" />
                <div className="grid grid-cols-2 gap-2">
                  <input aria-label="City" required placeholder="City" value={draftAddress.city} onChange={(event) => setDraftAddress({ ...draftAddress, city: event.target.value })} className="border border-[#e1ded6] px-2 py-2 outline-none focus:border-[#77746e]" />
                  <input aria-label="State or region" required placeholder="State / region" value={draftAddress.region} onChange={(event) => setDraftAddress({ ...draftAddress, region: event.target.value })} className="border border-[#e1ded6] px-2 py-2 outline-none focus:border-[#77746e]" />
                  <input aria-label="Postal code" required placeholder="Postal code" value={draftAddress.postal_code} onChange={(event) => setDraftAddress({ ...draftAddress, postal_code: event.target.value })} className="border border-[#e1ded6] px-2 py-2 outline-none focus:border-[#77746e]" />
                  <input aria-label="Country" required placeholder="Country" value={draftAddress.country} onChange={(event) => setDraftAddress({ ...draftAddress, country: event.target.value })} className="border border-[#e1ded6] px-2 py-2 outline-none focus:border-[#77746e]" />
                </div>
                <input aria-label="Recipient name" required placeholder="Recipient name" value={draftAddress.recipient_name} onChange={(event) => setDraftAddress({ ...draftAddress, recipient_name: event.target.value })} className="border border-[#e1ded6] px-2 py-2 outline-none focus:border-[#77746e]" />
                <div className="flex justify-end gap-3">
                  <button type="submit" disabled={saving} className="font-medium underline underline-offset-2 disabled:opacity-60">{saving ? "Saving…" : "Save address"}</button>
                  <button type="button" onClick={() => { setDraftAddress(address ?? { ...emptyAddress, recipient_name: fullName }); setEditingAddress(false); }} className="text-[#77746e] underline underline-offset-2">Cancel</button>
                </div>
              </form>
            ) : (
              <div className="flex flex-wrap items-center justify-end gap-x-2 gap-y-1 text-right">
                <span className="font-medium">{formatAddress(address)}</span>
                <button type="button" onClick={() => { setDraftAddress(address ?? { ...emptyAddress, recipient_name: fullName }); setEditingAddress(true); }} className="font-medium underline underline-offset-2">Edit</button>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="mt-8" aria-labelledby="orders-heading">
        <h2 id="orders-heading" className="mb-3 text-xs font-semibold uppercase tracking-[0.04em]">Order history</h2>
        {orders.length === 0 ? (
          <div className="border border-[#e1ded6] bg-white px-4 py-6 text-xs text-[#77746e]">No orders yet.</div>
        ) : (
          <div className="divide-y divide-[#e1ded6] border border-[#e1ded6] bg-white">
            {orders.map((order) => {
              const orderLabel = "FS-" + order.id.slice(-4).toUpperCase();
              const isExpanded = expandedOrder === order.id;
              return (
                <div key={order.id}>
                  <button type="button" onClick={() => setExpandedOrder(isExpanded ? null : order.id)} aria-expanded={isExpanded} className="grid w-full grid-cols-[16px_1fr_auto_auto_12px] items-center gap-2 px-4 py-3 text-left sm:grid-cols-[16px_1fr_100px_48px_12px] sm:gap-2.5">
                    <span className="text-sm text-[#526b55]" aria-hidden="true">✓</span>
                    <span className="min-w-0">
                      <span className="block text-xs font-medium">{orderLabel}</span>
                      <span className="block text-[11px] text-[#77746e]">{new Date(order.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                    </span>
                    <span className="hidden text-right text-xs capitalize text-[#77746e] sm:block">{order.status}</span>
                    <span className="text-right text-xs font-semibold">₹{Number(order.total).toLocaleString("en-IN")}</span>
                    <span className="text-right text-base leading-none text-[#77746e]" aria-hidden="true">{isExpanded ? "⌄" : "›"}</span>
                  </button>
                  {isExpanded && (
                    <div className="border-t border-[#e1ded6] bg-[#faf9f6] px-12 py-3 text-xs">
                      <p className="capitalize text-[#77746e]">Payment: <span className="text-[#191916]">{order.payment_status}</span></p>
                      <ul className="mt-1 space-y-1 text-[#77746e]">
                        {order.order_items.map((item, index) => <li key={index}>{item.product_name} × {item.quantity}</li>)}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
