import { useEffect, useState } from "react";
import { createOrder, fetchDefaultAddress, saveDefaultAddress } from "../services/api.jsx";
import { supabase } from "../services/supabase.js";

const blankAddress = (name = "") => ({
  recipient_name: name,
  line1: "",
  line2: "",
  city: "",
  region: "",
  postal_code: "",
  country: "India",
});

export default function Checkout({ user, onBack, onOrderPlaced }) {
  const [address, setAddress] = useState(blankAddress(user?.user_metadata?.full_name ?? ""));
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user || !supabase) {
      setLoading(false);
      return undefined;
    }
    let mounted = true;
    fetchDefaultAddress(user.id)
      .then((saved) => {
        if (mounted && saved) setAddress(saved);
      })
      .catch((loadError) => {
        if (mounted) setError(loadError.message);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => { mounted = false; };
  }, [user]);

  function changeField(event) {
    setAddress((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function placeOrder(event) {
    event.preventDefault();
    if (!user || !supabase) {
      setError("Please sign in before placing an order.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const savedAddress = await saveDefaultAddress(user.id, address);
      const orderId = await createOrder(savedAddress.id);
      onOrderPlaced(orderId);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass = "mt-1.5 h-11 w-full border border-[#d7d2c8] bg-white px-3 text-sm outline-none focus:border-[#77746e]";

  return (
    <main className="mx-auto min-h-[calc(100vh-56px)] max-w-[900px] px-5 pb-14 pt-8 sm:pt-10">
      <button type="button" onClick={onBack} className="mb-5 text-xs text-[#77746e] underline underline-offset-4 hover:text-[#191916]">Back to cart</button>
      <h1 className="text-[28px] font-semibold tracking-[-0.025em]">Checkout</h1>
      <p className="mt-2 text-sm text-[#77746e]">Add a shipping address to place your order.</p>

      {loading && <p className="mt-5 text-xs text-[#77746e]">Loading saved address…</p>}
      {error && <p role="alert" className="mt-5 border border-[#e6c7c3] bg-[#fff8f7] px-4 py-3 text-xs text-[#9c2f26]">{error}</p>}

      <form onSubmit={placeOrder} className="mt-7 border border-[#e1ded6] bg-white p-5 sm:p-7">
        <h2 className="text-base font-semibold">Shipping address</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-xs text-[#77746e] sm:col-span-2">Recipient name
            <input name="recipient_name" value={address.recipient_name} onChange={changeField} required className={inputClass} autoComplete="name" />
          </label>
          <label className="text-xs text-[#77746e] sm:col-span-2">Address line 1
            <input name="line1" value={address.line1} onChange={changeField} required className={inputClass} autoComplete="address-line1" />
          </label>
          <label className="text-xs text-[#77746e] sm:col-span-2">Address line 2 (optional)
            <input name="line2" value={address.line2 ?? ""} onChange={changeField} className={inputClass} autoComplete="address-line2" />
          </label>
          <label className="text-xs text-[#77746e]">City
            <input name="city" value={address.city} onChange={changeField} required className={inputClass} autoComplete="address-level2" />
          </label>
          <label className="text-xs text-[#77746e]">State or region
            <input name="region" value={address.region} onChange={changeField} required className={inputClass} autoComplete="address-level1" />
          </label>
          <label className="text-xs text-[#77746e]">Postal code
            <input name="postal_code" value={address.postal_code} onChange={changeField} required className={inputClass} autoComplete="postal-code" />
          </label>
          <label className="text-xs text-[#77746e]">Country
            <input name="country" value={address.country} onChange={changeField} required className={inputClass} autoComplete="country-name" />
          </label>
        </div>
        <div className="mt-6 border-t border-[#e1ded6] pt-4">
          <p className="text-xs leading-5 text-[#77746e]">Placing this order records it as unpaid. Online payment is not configured yet.</p>
          <button type="submit" disabled={submitting || loading} className="mt-4 min-h-[50px] w-full bg-[#191916] px-5 text-sm font-medium text-white transition hover:bg-[#5b584f] disabled:cursor-wait disabled:opacity-60 sm:w-auto">
            {submitting ? "Placing order…" : "Place order"}
          </button>
        </div>
      </form>
    </main>
  );
}
