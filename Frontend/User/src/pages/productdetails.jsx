export default function ProductDetails({ product, onBack, onAdd }) {
  const outOfStock = product.stock === 0;

  return (
    <main className="mx-auto min-h-[calc(100vh-56px)] max-w-[1000px] px-5 pb-14 pt-7 lg:px-0">
      <button type="button" onClick={onBack} className="mb-6 text-xs text-[#77746e] underline decoration-[#c9c4b8] underline-offset-4 hover:text-[#191916]">Back to catalog</button>
      <div className="grid gap-8 sm:grid-cols-2 sm:gap-12">
        <div className="aspect-square overflow-hidden" style={{ backgroundColor: product.color }}>
          {product.image_url ? <img src={product.image_url} alt={product.name} className="size-full object-cover" /> : <div className="grid size-full place-items-center text-xs text-[#77746e]">Product image</div>}
        </div>
        <section className="flex flex-col items-start pt-1">
          <p className="text-[10px] uppercase tracking-[0.1em] text-[#77746e]">{product.category}</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-[-0.025em]">{product.name}</h1>
          <p className="mt-3 text-sm text-[#77746e]">{product.detail}</p>
          <p className="mt-5 text-lg font-semibold">₹{Number(product.price).toLocaleString("en-IN")}</p>
          <p className={"mt-3 text-xs " + (outOfStock ? "text-[#a1372c]" : "text-[#526b55]")}>{outOfStock ? "Out of stock" : "In stock"}</p>
          {(product.length_cm || product.weight_kg) && (
            <dl className="mt-7 w-full border-y border-[#e1ded6] py-4 text-xs">
              {product.length_cm && <div className="flex justify-between py-1"><dt className="text-[#77746e]">Height</dt><dd>{product.length_cm} cm</dd></div>}
              {product.weight_kg && <div className="flex justify-between py-1"><dt className="text-[#77746e]">Weight</dt><dd>{product.weight_kg} kg</dd></div>}
            </dl>
          )}
          <button type="button" onClick={() => onAdd(product)} disabled={outOfStock} className="mt-7 min-h-[48px] w-full bg-[#191916] px-5 text-sm font-medium text-white transition hover:bg-[#5b584f] disabled:cursor-not-allowed disabled:bg-[#77746e] sm:w-auto">Add to cart</button>
        </section>
      </div>
    </main>
  );
}
