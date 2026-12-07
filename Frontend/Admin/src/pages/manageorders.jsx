const statuses = ["placed", "processing", "shipped", "delivered", "cancelled"];
const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export default function ManageOrders({ orders, loading, onStatusChange }) {
  return (
    <main className="mx-auto max-w-[1348px] px-5 pb-14 pt-10 sm:px-8 sm:pt-11">
      <div className="mb-7">
        <h1 className="text-[30px] font-semibold leading-tight tracking-[-0.025em]">Orders</h1>
        <p className="mt-2 text-sm text-[#77746e]">Review customer orders and update fulfillment status.</p>
      </div>
      {loading ? <p className="py-10 text-center text-sm text-[#77746e]">Loading orders…</p> : (
        <div className="overflow-x-auto border border-[#e1ded6] bg-white">
          <table className="w-full min-w-[850px] border-collapse text-left">
            <thead><tr className="h-12 border-b border-[#e1ded6] text-[11px] uppercase tracking-[0.08em] text-[#77746e]"><th scope="col" className="px-5 font-medium">Order</th><th scope="col" className="px-4 font-medium">Customer</th><th scope="col" className="px-4 font-medium">Items</th><th scope="col" className="px-4 font-medium">Total</th><th scope="col" className="px-4 font-medium">Payment</th><th scope="col" className="px-4 font-medium">Status</th></tr></thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="min-h-[72px] border-b border-[#e1ded6] last:border-b-0">
                  <th scope="row" className="px-5 py-4 text-sm font-medium">FS-{order.id.slice(-4).toUpperCase()}<span className="mt-1 block text-[11px] font-normal text-[#77746e]">{new Date(order.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span></th>
                  <td className="px-4 text-xs"><span className="block">{order.profiles?.full_name || "Customer"}</span><span className="mt-1 block text-[#77746e]">{order.profiles?.email || ""}</span></td>
                  <td className="px-4 text-xs text-[#5e5b55]">{order.order_items?.reduce((sum, item) => sum + item.quantity, 0) ?? 0}</td>
                  <td className="px-4 text-sm font-medium">{money.format(order.total)}</td>
                  <td className="px-4 text-xs capitalize text-[#77746e]">{order.payment_status}</td>
                  <td className="px-4"><label className="sr-only" htmlFor={"order-" + order.id}>Order status</label><select id={"order-" + order.id} value={order.status} onChange={(event) => onStatusChange(order.id, event.target.value)} className="border border-[#e1ded6] bg-[#f8f7f3] px-2 py-2 text-xs capitalize outline-none focus:border-[#77746e]">{statuses.map((status) => <option key={status} value={status}>{status}</option>)}</select></td>
                </tr>
              ))}
              {!orders.length && <tr><td colSpan="6" className="px-5 py-12 text-center text-sm text-[#77746e]">No orders yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
