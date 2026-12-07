// Local fallback data. The active catalog is loaded from the Supabase products table.
const products = [
  { id: 1, category: "Indoor", name: "Snake Plant", detail: "45 cm · 1.2 kg", price: 499, length_cm: 45, weight_kg: 1.2, stock: 10, color: "#d8d3c3" },
  { id: 2, category: "Indoor", name: "Money Plant", detail: "35 cm · 0.8 kg", price: 299, length_cm: 35, weight_kg: 0.8, stock: 10, color: "#cbbda5" },
  { id: 3, category: "Indoor", name: "Monstera Deliciosa", detail: "60 cm · 2.5 kg", price: 1299, length_cm: 60, weight_kg: 2.5, stock: 10, color: "#d7c9bb" },
  { id: 4, category: "Succulent", name: "Jade Plant", detail: "25 cm · 0.9 kg", price: 449, length_cm: 25, weight_kg: 0.9, stock: 10, color: "#c1b29f" },
  { id: 5, category: "Succulent", name: "Echeveria Rosette", detail: "12 cm · 0.4 kg", price: 249, length_cm: 12, weight_kg: 0.4, stock: 10, color: "#e1dacb" },
  { id: 6, category: "Succulent", name: "Aloe Vera", detail: "30 cm · 0.7 kg", price: 399, length_cm: 30, weight_kg: 0.7, stock: 10, color: "#d9d1bd" },
  { id: 7, category: "Indoor", name: "Peace Lily", detail: "50 cm · 1.8 kg", price: 799, length_cm: 50, weight_kg: 1.8, stock: 10, color: "#cec2ad" },
  { id: 8, category: "Indoor", name: "Rubber Plant", detail: "55 cm · 2.1 kg", price: 999, length_cm: 55, weight_kg: 2.1, stock: 10, color: "#e5dece" },
];

export default products;
