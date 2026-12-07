import { useEffect, useMemo, useState } from "react";
import sampleProducts from "./pages/product.jsx";
import Profile from "./pages/profile.jsx";
import Cart from "./pages/cart.jsx";
import Checkout from "./pages/checkout.jsx";
import ProductDetails from "./pages/productdetails.jsx";
import Login from "./pages/login.jsx";
import Footer from "./components/footer.jsx";
import { supabase, supabaseConfigured } from "./services/supabase.js";
import { deleteCartItem, fetchCart, fetchProducts, saveCartItem } from "./services/api.jsx";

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

function ProductCard({ product, onAdd, onView }) {
  return (
    <article className="group min-w-0">
      <div
        className="relative aspect-square overflow-hidden"
        style={{ backgroundColor: product.color }}
      >
        {product.image_url && (
          <img src={product.image_url} alt={product.name} className="size-full object-cover" loading="lazy" />
        )}
        <button
          type="button"
          onClick={() => onAdd(product)}
          disabled={product.stock === 0}
          aria-label={`Add ${product.name} to cart`}
          className="absolute bottom-2 right-2 grid size-8 place-items-center bg-[#191916] text-xl leading-none text-white transition hover:bg-[#5b584f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-not-allowed disabled:bg-[#77746e]"
        >
          {product.stock === 0 ? "×" : "+"}
        </button>
      </div>
      <p className="mt-2.5 text-[10px] uppercase tracking-[0.1em] text-[#77746e]">
        {product.category}
      </p>
      <h2 className="mt-0.5 text-sm font-semibold leading-5 text-[#191916]">
        <button type="button" onClick={() => onView(product)} className="text-left hover:underline hover:underline-offset-2">{product.name}</button>
      </h2>
      <p className="text-xs leading-4 text-[#77746e]">{product.detail}</p>
      <p className="mt-1 text-sm font-semibold text-[#191916]">
        ₹{product.price}
      </p>
    </article>
  );
}

export default function App() {
  const [products, setProducts] = useState(sampleProducts);
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [cartItems, setCartItems] = useState(() => {
    try {
      return JSON.parse(window.localStorage.getItem("fieldstore-cart") || "[]");
    } catch {
      return [];
    }
  });
  const [notice, setNotice] = useState("");
  const [currentPage, setCurrentPage] = useState("shop");
  const [authUser, setAuthUser] = useState(null);
  const [dataError, setDataError] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0);

  useEffect(() => {
    if (!supabase) return undefined;
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (mounted) setAuthUser(data.session?.user ?? null);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setAuthUser(session?.user ?? null);
      if (event === "SIGNED_IN") setCurrentPage("shop");
      if (event === "SIGNED_OUT") {
        setCartItems([]);
        window.localStorage.removeItem("fieldstore-cart");
      }
    });
    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!supabaseConfigured || !supabase) return undefined;
    let mounted = true;
    fetchProducts()
      .then((rows) => {
        if (mounted) {
          setProducts(rows);
          setDataError("");
        }
      })
      .catch((error) => {
        if (mounted) setDataError("Could not load products from Supabase: " + error.message);
      });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!authUser || !supabase) return undefined;
    let mounted = true;
    fetchCart(authUser.id)
      .then(async (savedItems) => {
        if (!mounted) return;
        const merged = new Map(savedItems.map((item) => [item.id, item]));
        for (const guestItem of cartItems) {
          const existing = merged.get(guestItem.id);
          merged.set(guestItem.id, {
            ...guestItem,
            ...(existing ?? {}),
            quantity: (existing?.quantity ?? 0) + guestItem.quantity,
          });
        }
        const mergedItems = [...merged.values()];
        await Promise.all(mergedItems.map((item) => saveCartItem(authUser.id, item.id, item.quantity)));
        if (mounted) {
          setCartItems(mergedItems);
          window.localStorage.removeItem("fieldstore-cart");
        }
      })
      .catch((error) => { if (mounted) showNotice("Could not load saved cart: " + error.message); });
    return () => { mounted = false; };
  }, [authUser]);

  useEffect(() => {
    if (!authUser) window.localStorage.setItem("fieldstore-cart", JSON.stringify(cartItems));
  }, [authUser, cartItems]);

  const categories = useMemo(
    () => ["All", ...new Set(products.map((product) => product.category).filter(Boolean))],
    [products],
  );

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
    const newQuantity = (cartItems.find((item) => item.id === product.id)?.quantity ?? 0) + 1;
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
    showNotice(product.name + " added to your bag");
    if (authUser && supabase) {
      saveCartItem(authUser.id, product.id, newQuantity).catch((error) => {
        showNotice("Could not save cart: " + error.message);
      });
    }
  }

  function changeQuantity(productId, quantity) {
    const nextQuantity = Math.max(1, quantity);
    setCartItems((items) =>
      items.map((item) =>
        item.id === productId
          ? { ...item, quantity: nextQuantity }
          : item,
      ),
    );
    if (authUser && supabase) {
      saveCartItem(authUser.id, productId, nextQuantity).catch((error) => {
        showNotice("Could not update cart: " + error.message);
      });
    }
  }

  function removeFromCart(productId) {
    setCartItems((items) => items.filter((item) => item.id !== productId));
    if (authUser && supabase) {
      deleteCartItem(authUser.id, productId).catch((error) => {
        showNotice("Could not remove item: " + error.message);
      });
    }
  }

  async function signOut() {
    if (supabase && authUser) {
      const { error } = await supabase.auth.signOut();
      if (error) showNotice(error.message);
    }
    setCurrentPage("login");
  }

  if (currentPage === "login") {
    return <Login onHome={() => setCurrentPage("shop")} onSignedIn={() => setCurrentPage("shop")} />;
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
              onClick={() => setCurrentPage(authUser ? "profile" : "login")}
              aria-label={authUser ? "Open profile" : "Sign in"}
              className="grid size-[36px] place-items-center border border-[#e1ded6] hover:bg-white"
            >
              <Icon name="user" className="size-[17px]" />
            </button>
            <button
              type="button"
              onClick={signOut}
              aria-label={authUser ? "Sign out" : "Open sign in"}
              className="grid size-[36px] place-items-center border border-[#e1ded6] hover:bg-white"
            >
              <Icon name="logout" className="size-[17px]" />
            </button>
          </div>
        </div>
      </header>

      {currentPage === "profile" ? (
        <Profile user={authUser} onSignIn={() => setCurrentPage("login")} />
      ) : currentPage === "product" && selectedProduct ? (
        <ProductDetails
          product={products.find((item) => item.id === selectedProduct.id) ?? selectedProduct}
          onBack={() => setCurrentPage("shop")}
          onAdd={addToCart}
        />
      ) : currentPage === "checkout" ? (
        <Checkout
          user={authUser}
          onBack={() => setCurrentPage("cart")}
          onOrderPlaced={(orderId) => {
            setCartItems([]);
            setCurrentPage("profile");
            showNotice("Order " + orderId.slice(-6).toUpperCase() + " placed. Payment is pending.");
          }}
        />
      ) : currentPage === "cart" ? (
        <Cart
          items={cartItems}
          onQuantityChange={changeQuantity}
          onRemove={removeFromCart}
          onContinueShopping={() => setCurrentPage("shop")}
          onCheckout={() => {
            if (!authUser) {
              setCurrentPage("login");
              showNotice("Sign in to continue to checkout");
            } else {
              setCurrentPage("checkout");
            }
          }}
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
                  onView={(item) => { setSelectedProduct(item); setCurrentPage("product"); }}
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

      {dataError && (
        <p role="alert" className="mx-auto mt-4 max-w-[1000px] border border-[#e6c7c3] bg-[#fff8f7] px-4 py-3 text-xs text-[#9c2f26]">
          {dataError}
        </p>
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
