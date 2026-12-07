import { useMemo, useState } from "react";
import DataTable from "../components/datatable.jsx";

const emptyForm = { name: "", category: "Indoor", detail: "", price: "", length: "", weight: "", stock: "", color: "#d8d3c3" };

function SearchIcon() {
  return <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.3" /><path d="m16 16 4 4" /></svg>;
}

function ProductForm({ product, onClose, onSave }) {
  const [form, setForm] = useState(product ? { ...product } : { ...emptyForm });
  const [error, setError] = useState("");

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    const name = form.name.trim();
    const price = Number(form.price);
    const length = Number(form.length);
    const weight = Number(form.weight);
    const stock = Number(form.stock);
    if (!name || !Number.isFinite(price) || price < 0 || !Number.isFinite(length) || length < 0 || !Number.isFinite(weight) || weight < 0 || !Number.isInteger(stock) || stock < 0) {
      setError("Enter a product name and valid non-negative numbers for price, dimensions, weight, and stock.");
      return;
    }
    try {
      await onSave({ ...form, name, price, length, weight, stock });
    } catch (saveError) {
      setError(saveError.message || "Could not save product.");
    }
  }

  const inputClass = "mt-1.5 h-10 w-full border border-[#d7d2c8] bg-white px-3 text-sm outline-none focus:border-[#77746e]";

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/35 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="product-form-title" className="max-h-[90vh] w-full max-w-[520px] overflow-y-auto border border-[#e1ded6] bg-[#f8f7f3] p-5 shadow-xl sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="product-form-title" className="text-xl font-semibold">{product ? "Edit product" : "Add product"}</h2>
            <p className="mt-1 text-xs text-[#77746e]">Enter the product details below.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close form" className="px-2 text-2xl leading-none text-[#77746e] hover:text-[#191916]">×</button>
        </div>
        <form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-2">
          <label className="text-xs text-[#77746e] sm:col-span-2">Product name
            <input name="name" value={form.name} onChange={updateField} required maxLength={80} className={inputClass} placeholder="e.g. Snake Plant" />
          </label>
          <label className="text-xs text-[#77746e]">Category
            <select name="category" value={form.category || "Indoor"} onChange={updateField} className={inputClass}>
              <option value="Indoor">Indoor</option>
              <option value="Succulent">Succulent</option>
            </select>
          </label>
          <label className="text-xs text-[#77746e]">Short description
            <input name="detail" value={form.detail || ""} onChange={updateField} maxLength={120} className={inputClass} placeholder="Care or product details" />
          </label>
          <label className="text-xs text-[#77746e]">Price (INR)
            <input name="price" type="number" min="0" step="1" value={form.price} onChange={updateField} required className={inputClass} />
          </label>
          <label className="text-xs text-[#77746e]">Length (cm)
            <input name="length" type="number" min="0" step="1" value={form.length} onChange={updateField} required className={inputClass} />
          </label>
          <label className="text-xs text-[#77746e]">Weight (kg)
            <input name="weight" type="number" min="0" step="0.1" value={form.weight} onChange={updateField} required className={inputClass} />
          </label>
          <label className="text-xs text-[#77746e]">Stock quantity
            <input name="stock" type="number" min="0" step="1" value={form.stock} onChange={updateField} required className={inputClass} />
          </label>
          <label className="flex items-center gap-3 text-xs text-[#77746e] sm:col-span-2">Image placeholder color
            <input name="color" type="color" value={form.color} onChange={updateField} className="size-10 cursor-pointer border border-[#d7d2c8] bg-white p-1" />
          </label>
          {error && <p role="alert" className="text-xs leading-5 text-[#b42318] sm:col-span-2">{error}</p>}
          <div className="mt-2 flex justify-end gap-2 sm:col-span-2">
            <button type="button" onClick={onClose} className="h-10 border border-[#d7d2c8] px-4 text-sm hover:bg-white">Cancel</button>
            <button type="submit" className="h-10 bg-[#191916] px-5 text-sm font-medium text-white hover:bg-[#383831]">Save product</button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default function ManageProducts({ products, loading, onSave, onDelete }) {
  const [search, setSearch] = useState("");
  const [editingProduct, setEditingProduct] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [notice, setNotice] = useState("");
  const [operationError, setOperationError] = useState("");

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) => product.name.toLowerCase().includes(query));
  }, [products, search]);

  async function saveProduct(product) {
    setOperationError("");
    try {
      await onSave(product);
      setShowForm(false);
      setEditingProduct(null);
      setNotice("Product saved.");
      window.setTimeout(() => setNotice(""), 2600);
    } catch (error) {
      throw error;
    }
  }

  function editProduct(product) {
    setEditingProduct(product);
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingProduct(null);
  }

  return (
    <main id="products" className="mx-auto max-w-[1348px] px-5 pb-14 pt-10 sm:px-8 sm:pt-11">
      <div className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[30px] font-semibold leading-tight tracking-[-0.025em]">Products</h1>
          <p className="mt-2 text-sm text-[#77746e]">Manage product details and inventory for your nursery.</p>
        </div>
        <button type="button" onClick={() => { setEditingProduct(null); setShowForm(true); }} className="inline-flex h-[50px] items-center justify-center gap-3 bg-[#191916] px-6 text-sm font-semibold text-white transition hover:bg-[#383831]">
          <span className="text-xl leading-none" aria-hidden="true">+</span>
          Add product
        </button>
      </div>

      <section className="mb-8 grid gap-4 sm:grid-cols-2" aria-label="Product inventory summary">
        <div className="border border-[#e1ded6] bg-white px-5 py-4">
          <p className="text-[11px] uppercase tracking-[0.08em] text-[#77746e]">Products</p>
          <p className="mt-1 text-[27px] font-semibold leading-8 tabular-nums">{products.length}</p>
        </div>
        <div className="border border-[#e1ded6] bg-white px-5 py-4">
          <p className="text-[11px] uppercase tracking-[0.08em] text-[#77746e]">Out of stock</p>
          <p className="mt-1 text-[27px] font-semibold leading-8 tabular-nums">{products.filter((product) => product.stock === 0).length}</p>
        </div>
      </section>

      <label className="mb-5 flex h-[50px] w-full max-w-[425px] items-center gap-3 border border-[#e1ded6] bg-white px-4 text-[#77746e] focus-within:border-[#bcb6aa]">
        <SearchIcon />
        <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search products" className="h-full min-w-0 flex-1 bg-transparent text-sm text-[#191916] outline-none placeholder:text-[#77746e]" />
      </label>

      {operationError && <p role="alert" className="mb-4 border border-[#e6c7c3] bg-[#fff8f7] px-4 py-3 text-xs text-[#9c2f26]">{operationError}</p>}
      {notice && <p role="status" aria-live="polite" className="mb-4 text-xs text-[#526b55]">{notice}</p>}
      {loading ? (
        <p className="border border-[#e1ded6] bg-white py-12 text-center text-sm text-[#77746e]">Loading products…</p>
      ) : (
        <DataTable
          products={filteredProducts}
          onEdit={editProduct}
          onDelete={async (product) => {
          if (!window.confirm("Delete " + product.name + "? This cannot be undone.")) return;
          setOperationError("");
          try {
            await onDelete(product.id);
            setNotice("Product deleted.");
            window.setTimeout(() => setNotice(""), 2600);
          } catch (error) {
            setOperationError(error.message);
          }
          }}
        />
      )}

      {showForm && <ProductForm product={editingProduct} onClose={closeForm} onSave={saveProduct} />}
    </main>
  );
}
