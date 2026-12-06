import { useMemo, useState } from "react";
import products from "./pages/product.jsx";
import Profile from "./pages/profile.jsx";
import Cart from "./pages/cart.jsx";
import Login from "./pages/login.jsx";
import Footer from "./components/footer.jsx";

const categories = ["All", "Desk", "Kitchen", "Light", "Textile"];

function Icon({ name, className = "" }) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className,
    "aria-hidden": true,
  };

  if (name === "bag")
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <path d="M5 8h14l-1 12H6L5 8Z" />
        <path d="M9 9V6a3 3 0 0 1 6 0v3" />
        <path d="M10 12v1m4-1v1" />
      </svg>
    );
  if (name === "user")
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <circle cx="12" cy="8" r="3.2" />
        <path d="M5.5 20a6.5 6.5 0 0 1 13 0" />
      </svg>
    );
  if (name === "logout")
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <path d="M10 5H5v14h5" />
        <path d="M13 8l4 4-4 4m4-4H9" />
      </svg>
    );
  if (name === "search")
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <circle cx="10.8" cy="10.8" r="6.3" />
        <path d="m16 16 4 4" />
      </svg>
    );
  return null;
}

function ProductCard({ product, onAdd }) {
  return (
    <article className="group min-w-0">
      <div
        className="relative aspect-square overflow-hidden"
        style={{ backgroundColor: product.color }}
      >
        <button
          type="button"
          onClick={() => onAdd(product)}
          aria-label={`Add ${product.name} to cart`}
          className="absolute bottom-2 right-2 grid size-8 place-items-center bg-[#191916] text-xl leading-none text-white transition hover:bg-[#5b584f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
        >
          +
        </button>
      </div>
      <p className="mt-2.5 text-[10px] uppercase tracking-[0.1em] text-[#77746e]">
        {product.category}
      </p>
      <h2 className="mt-0.5 text-sm font-semibold leading-5 text-[#191916]">
        {product.name}
      </h2>
      <p className="text-xs leading-4 text-[#77746e]">{product.detail}</p>
      <p className="mt-1 text-sm font-semibold text-[#191916]">
        ₹{product.price}
      </p>
    </article>
  );
}

export default function App() {
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [cartItems, setCartItems] = useState([]);
  const [notice, setNotice] = useState("");
  const [currentPage, setCurrentPage] = useState("shop");
  const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0);

  const visibleProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        category === "All" || product.category === category;
      const matchesQuery =
        !normalizedQuery ||
        `${product.name} ${product.category} ${product.detail}`
          .toLowerCase()
          .includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });
  }, [category, query]);

  function showNotice(message) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2200);
  }

  function addToCart(product) {
    setCartItems((items) => {
      const existingItem = items.find((item) => item.id === product.id);
      if (existingItem) {
        return items.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }
      return [...items, { ...product, quantity: 1 }];
    });
    showNotice(`${product.name} added to your bag`);
  }

  function changeQuantity(productId, quantity) {
    setCartItems((items) =>
      items.map((item) =>
        item.id === productId
          ? { ...item, quantity: Math.max(1, quantity) }
          : item,
      ),
    );
  }

  function removeFromCart(productId) {
    setCartItems((items) => items.filter((item) => item.id !== productId));
  }

  if (currentPage === "login") {
    return <Login onHome={() => setCurrentPage("shop")} />;
  }

  return (
    <div className="min-h-screen bg-[#f8f7f3] text-[#191916]">
      <header className="border-b border-[#e3e0d8]">
        <div className="mx-auto flex min-h-[68px] max-w-[1000px] flex-wrap items-center gap-x-7 gap-y-3 px-5 py-3 lg:flex-nowrap lg:px-0">
          <button
            type="button"
            onClick={() => setCurrentPage("shop")}
            className="flex shrink-0 items-center gap-2 text-sm font-semibold tracking-tight"
            aria-label="Fieldstore home"
          >
            <span
              className="size-[21px] rotate-45 border border-[#191916]"
              aria-hidden="true"
            />
            <span>Fieldstore</span>
          </button>

          <nav
            className="flex h-9 items-stretch gap-4 text-xs"
            aria-label="Main navigation"
          >
            <button
              type="button"
              onClick={() => setCurrentPage("shop")}
              aria-current={currentPage === "shop" ? "page" : undefined}
              className={`flex items-center border-b px-2 ${currentPage === "shop" ? "border-[#191916] font-medium text-[#191916]" : "border-transparent text-[#77746e] hover:text-[#191916]"}`}
            >
              Shop
            </button>
          </nav>

          <label className="flex h-[35px] min-w-[190px] flex-1 items-center gap-2 border border-[#e1ded6] bg-white px-2.5 lg:ml-1 lg:max-w-[320px]">
            <Icon name="search" className="size-4 shrink-0 text-[#77746e]" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search products"
              className="w-full bg-transparent text-xs outline-none placeholder:text-[#77746e]"
            />
          </label>

          <div className="ml-auto flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setCurrentPage("cart")}
              aria-label={`Shopping bag, ${cartCount} items`}
              aria-current={currentPage === "cart" ? "page" : undefined}
              className="relative grid size-[36px] place-items-center border border-[#e1ded6] hover:bg-white"
            >
              <Icon name="bag" className="size-[17px]" />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 grid size-4 place-items-center rounded-full bg-[#191916] text-[9px] text-white">
                  {cartCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setCurrentPage("profile")}
              aria-label="Open profile"
              className="grid size-[36px] place-items-center border border-[#e1ded6] hover:bg-white"
            >
              <Icon name="user" className="size-[17px]" />
            </button>
            <button
              type="button"
              onClick={() => setCurrentPage("login")}
              aria-label="Sign in or sign out"
              className="grid size-[36px] place-items-center border border-[#e1ded6] hover:bg-white"
            >
              <Icon name="logout" className="size-[17px]" />
            </button>
          </div>
        </div>
      </header>

      {currentPage === "profile" ? (
        <Profile />
      ) : currentPage === "cart" ? (
        <Cart
          items={cartItems}
          onQuantityChange={changeQuantity}
          onRemove={removeFromCart}
          onContinueShopping={() => setCurrentPage("shop")}
          onCheckout={() => showNotice("Checkout will be available soon")}
        />
      ) : (
        <main
          id="catalog"
          className="mx-auto max-w-[1000px] px-5 pb-12 pt-8 lg:px-0 lg:pt-9"
        >
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-[25px] font-semibold leading-tight tracking-[-0.025em]">
                The catalog
              </h1>
              <p className="mt-1 text-xs text-[#77746e]">
                {visibleProducts.length}{" "}
                {visibleProducts.length === 1 ? "object" : "objects"} available
                today
              </p>
            </div>
            <div
              className="flex flex-wrap gap-1.5"
              aria-label="Filter products by category"
            >
              {categories.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCategory(item)}
                  aria-pressed={category === item}
                  className={`h-[29px] border px-3 text-[11px] transition ${category === item ? "border-[#191916] bg-[#191916] text-white" : "border-[#e1ded6] bg-transparent hover:bg-white"}`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {visibleProducts.length > 0 ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-7">
              {visibleProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAdd={addToCart}
                />
              ))}
            </div>
          ) : (
            <div className="border border-[#e1ded6] py-14 text-center text-sm text-[#77746e]">
              No products match “{query}”. Try another search.
            </div>
          )}
        </main>
      )}

      <Footer
        onCategorySelect={(item) => {
          setCategory(item);
          setCurrentPage("shop");
        }}
      />

      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-5 left-1/2 -translate-x-1/2 bg-[#191916] px-4 py-2.5 text-xs text-white shadow-lg transition ${notice ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0"}`}
      >
        {notice}
      </div>
    </div>
  );
}
