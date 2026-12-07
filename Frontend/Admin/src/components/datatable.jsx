function LeafMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-6 text-[#314b3d]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 4c-8 0-14 3.5-14 10a5 5 0 0 0 5 5c6.5 0 9-7 9-15Z" />
      <path d="M5 20c2-4 5-7 10-10" />
    </svg>
  );
}

function EditIcon() {
  return <svg viewBox="0 0 24 24" className="size-[17px]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m14 5 5 5M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z" /><path d="M13 20h7" /></svg>;
}

function TrashIcon() {
  return <svg viewBox="0 0 24 24" className="size-[17px]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" /></svg>;
}

export default function DataTable({ products, onEdit, onDelete }) {
  return (
    <div className="overflow-x-auto border border-[#e1ded6] bg-white">
      <table className="w-full min-w-[760px] border-collapse text-left">
        <thead>
          <tr className="h-[48px] border-b border-[#e1ded6] text-[11px] uppercase tracking-[0.08em] text-[#77746e]">
            <th scope="col" className="w-[36%] px-5 font-medium">Product</th>
            <th scope="col" className="px-4 font-medium">Price</th>
            <th scope="col" className="px-4 font-medium">Length</th>
            <th scope="col" className="px-4 font-medium">Weight</th>
            <th scope="col" className="px-4 font-medium">Stock</th>
            <th scope="col" className="w-[104px] px-4"><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id} className="h-[86px] border-b border-[#e1ded6] last:border-b-0">
              <th scope="row" className="px-5 py-3 font-medium">
                <div className="flex min-w-0 items-center gap-4">
                  <span className="grid size-[55px] shrink-0 place-items-center" style={{ backgroundColor: product.color }}>
                    <LeafMark />
                  </span>
                  <span className="truncate text-sm text-[#191916]">{product.name}</span>
                </div>
              </th>
              <td className="px-4 text-sm font-medium">{new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(product.price)}</td>
              <td className="px-4 text-sm">{product.length} cm</td>
              <td className="px-4 text-sm">{product.weight} kg</td>
              <td className={"px-4 text-sm font-medium " + (product.stock === 0 ? "text-[#b42318]" : "text-[#191916]")}>{product.stock}</td>
              <td className="px-4">
                <div className="flex items-center justify-end gap-2">
                  <button type="button" onClick={() => onEdit(product)} aria-label={"Edit " + product.name} className="grid size-10 place-items-center border border-[#e1ded6] text-[#191916] transition hover:bg-[#f3f1eb]"><EditIcon /></button>
                  <button type="button" onClick={() => onDelete(product)} aria-label={"Delete " + product.name} className="grid size-10 place-items-center border border-[#e1ded6] text-[#b42318] transition hover:bg-[#fbf1ef]"><TrashIcon /></button>
                </div>
              </td>
            </tr>
          ))}
          {products.length === 0 && (
            <tr><td colSpan="6" className="px-5 py-12 text-center text-sm text-[#77746e]">No products found.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
