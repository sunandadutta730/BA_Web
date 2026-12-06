import { useState } from "react";

const orders = [
  { id: "FS-1042", date: "Aug 29, 2026", total: 1748, status: "Delivered", items: "Ridge Notebook, Kori Ceramic Mug" },
  { id: "FS-0997", date: "Jul 14, 2026", total: 699, status: "Delivered", items: "Waffle Hand Towel, Ridge Notebook" },
];

export default function Profile() {
  const [address, setAddress] = useState("221, Shanti Apartments, Bengaluru, Karnataka");
  const [draftAddress, setDraftAddress] = useState(address);
  const [editingAddress, setEditingAddress] = useState(false);
  const [expandedOrder, setExpandedOrder] = useState(null);

  function saveAddress(event) {
    event.preventDefault();
    setAddress(draftAddress.trim());
    setEditingAddress(false);
  }

  return (
    <main className="mx-auto min-h-[calc(100vh-56px)] max-w-[660px] px-5 pb-14 pt-9 sm:pt-10">
      <section className="mb-8 flex items-center gap-4" aria-labelledby="profile-name">
        <div className="grid size-[54px] shrink-0 place-items-center bg-[#e8ece5] text-lg font-medium text-[#20231f]" aria-hidden="true">PS</div>
        <div>
          <h1 id="profile-name" className="text-xl font-semibold leading-6 tracking-[-0.02em]">Priya Sharma</h1>
          <p className="mt-1 text-xs text-[#77746e]">priya.sharma@email.com</p>
        </div>
      </section>

      <section aria-labelledby="account-heading">
        <h2 id="account-heading" className="mb-3 text-xs font-semibold uppercase tracking-[0.04em]">Account details</h2>
        <div className="border border-[#e1ded6] bg-white">
          <div className="flex min-h-[42px] items-center justify-between gap-4 border-b border-[#e1ded6] px-4 py-2.5 text-xs">
            <span className="text-[#77746e]">Full name</span>
            <span className="text-right font-medium">Priya Sharma</span>
          </div>
          <div className="flex min-h-[42px] items-center justify-between gap-4 border-b border-[#e1ded6] px-4 py-2.5 text-xs">
            <span className="text-[#77746e]">Email</span>
            <span className="break-all text-right font-medium">priya.sharma@email.com</span>
          </div>
          <div className="flex min-h-[42px] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2.5 text-xs">
            <span className="text-[#77746e]">Shipping address</span>
            {editingAddress ? (
              <form onSubmit={saveAddress} className="flex w-full flex-wrap items-center justify-end gap-2 sm:w-auto">
                <input
                  autoFocus
                  value={draftAddress}
                  onChange={(event) => setDraftAddress(event.target.value)}
                  aria-label="Shipping address"
                  className="min-w-0 flex-1 border border-[#e1ded6] px-2 py-1 text-right outline-none focus:border-[#77746e] sm:w-[310px] sm:flex-none"
                />
                <button type="submit" className="font-medium underline underline-offset-2">Save</button>
                <button type="button" onClick={() => { setDraftAddress(address); setEditingAddress(false); }} className="text-[#77746e] underline underline-offset-2">Cancel</button>
              </form>
            ) : (
              <div className="flex flex-wrap items-center justify-end gap-x-2 gap-y-1 text-right">
                <span className="font-medium">{address || "No shipping address saved"}</span>
                <button type="button" onClick={() => { setDraftAddress(address); setEditingAddress(true); }} className="font-medium underline underline-offset-2">Edit</button>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="mt-8" aria-labelledby="orders-heading">
        <h2 id="orders-heading" className="mb-3 text-xs font-semibold uppercase tracking-[0.04em]">Order history</h2>
        <div className="divide-y divide-[#e1ded6] border border-[#e1ded6] bg-white">
          {orders.map((order) => {
            const isExpanded = expandedOrder === order.id;
            return (
              <div key={order.id}>
                <button
                  type="button"
                  onClick={() => setExpandedOrder(isExpanded ? null : order.id)}
                  aria-expanded={isExpanded}
                  className="grid w-full grid-cols-[16px_1fr_auto_auto_12px] items-center gap-2 px-4 py-3 text-left sm:grid-cols-[16px_1fr_100px_48px_12px] sm:gap-2.5"
                >
                  <span className="text-sm text-[#526b55]" aria-hidden="true">✓</span>
                  <span className="min-w-0">
                    <span className="block text-xs font-medium">{order.id}</span>
                    <span className="block text-[11px] text-[#77746e]">{order.date}</span>
                  </span>
                  <span className="hidden text-right text-xs text-[#77746e] sm:block">{order.status}</span>
                  <span className="text-right text-xs font-semibold">₹{order.total}</span>
                  <span className="text-right text-base leading-none text-[#77746e]" aria-hidden="true">{isExpanded ? "⌄" : "›"}</span>
                </button>
                {isExpanded && (
                  <div className="border-t border-[#e1ded6] bg-[#faf9f6] px-12 py-3 text-xs">
                    <p className="text-[#77746e]">Status: <span className="text-[#191916]">{order.status}</span></p>
                    <p className="mt-1 text-[#77746e]">Items: <span className="text-[#191916]">{order.items}</span></p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
