const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export default function Cart({ items, onQuantityChange, onRemove, onContinueShopping, onCheckout }) {
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);
  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
  const shipping = items.length > 0 ? 49 : 0;

  return (
    <main className="mx-auto min-h-[calc(100vh-56px)] max-w-[1110px] px-5 pb-16 pt-8 sm:pt-10 lg:px-0">
      <h1 className="mb-7 text-[28px] font-semibold leading-tight tracking-[-0.025em]">Your cart</h1>

      {items.length === 0 ? (
        <section className="border border-[#e1ded6] bg-white px-5 py-12 text-center sm:py-16">
          <p className="text-base font-medium">Your bag is empty</p>
          <p className="mt-2 text-sm text-[#77746e]">Explore the catalog and add something you love.</p>
          <button type="button" onClick={onContinueShopping} className="mt-6 bg-[#191916] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#5b584f]">Continue shopping</button>
        </section>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_350px] lg:gap-12">
          <section aria-label={`Cart items, ${itemCount} total`} className="space-y-3">
            {items.map((item) => (
              <article key={item.id} className="grid grid-cols-[58px_minmax(0,1fr)_auto] items-center gap-4 border border-[#e1ded6] bg-white p-4 sm:grid-cols-[70px_minmax(0,1fr)_auto_auto_20px] sm:gap-5">
                <div className="aspect-square w-[58px] sm:w-[70px] overflow-hidden" style={{ backgroundColor: item.color }} role="img" aria-label={`${item.name} image placeholder`}>
                  {item.image_url && <img src={item.image_url} alt="" className="size-full object-cover" />}
                </div>
                <div className="min-w-0">
                  <h2 className="truncate text-sm font-semibold">{item.name}</h2>
                  <p className="mt-1 text-xs text-[#77746e]">{money.format(item.price)} each</p>
                </div>

                <div className="col-start-2 flex h-9 w-fit items-center border border-[#e1ded6] sm:col-start-auto">
                  <button type="button" onClick={() => onQuantityChange(item.id, item.quantity - 1)} disabled={item.quantity <= 1} aria-label={`Decrease ${item.name} quantity`} className="grid size-8 place-items-center text-lg disabled:cursor-not-allowed disabled:text-[#c6c2b9]">−</button>
                  <span className="min-w-7 text-center text-sm tabular-nums" aria-live="polite">{item.quantity}</span>
                  <button type="button" onClick={() => onQuantityChange(item.id, item.quantity + 1)} aria-label={`Increase ${item.name} quantity`} className="grid size-8 place-items-center text-lg">+</button>
                </div>

                <p className="row-start-1 text-right text-sm font-semibold tabular-nums sm:row-auto">{money.format(item.price * item.quantity)}</p>
                <button type="button" onClick={() => onRemove(item.id)} aria-label={`Remove ${item.name} from cart`} className="col-start-3 row-start-2 justify-self-end px-1 text-xl leading-none text-[#77746e] hover:text-[#191916] sm:col-start-auto sm:row-auto">×</button>
              </article>
            ))}
            <button type="button" onClick={onContinueShopping} className="pt-2 text-xs text-[#77746e] underline decoration-[#c9c4b8] underline-offset-4 hover:text-[#191916]">Continue shopping</button>
          </section>

          <aside className="border border-[#e1ded6] bg-white p-5 sm:p-6" aria-labelledby="summary-heading">
            <h2 id="summary-heading" className="text-base font-semibold">Summary</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-[#77746e]">Subtotal</dt>
                <dd className="tabular-nums">{money.format(subtotal)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-[#77746e]">Shipping</dt>
                <dd className="tabular-nums">{money.format(shipping)}</dd>
              </div>
              <div className="flex items-center justify-between border-t border-[#e1ded6] pt-4 text-base font-semibold">
                <dt>Total</dt>
                <dd className="tabular-nums">{money.format(subtotal + shipping)}</dd>
              </div>
            </dl>
            <button type="button" onClick={onCheckout} className="mt-6 flex min-h-[50px] w-full items-center justify-center gap-2 bg-[#191916] px-4 text-sm font-medium text-white transition hover:bg-[#5b584f]">
              Checkout <span aria-hidden="true">→</span>
            </button>
          </aside>
        </div>
      )}
    </main>
  );
}
