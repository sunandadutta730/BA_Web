import { supabase } from "./supabase.js";

export function mapProduct(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    detail: row.detail,
    price: Number(row.price),
    length: row.length_cm ?? 0,
    weight: row.weight_kg ?? 0,
    stock: row.stock,
    image_url: row.image_url,
    color: row.color,
  };
}

function productPayload(product) {
  return {
    name: product.name,
    category: product.category || "Indoor",
    detail: product.detail || "",
    price: Number(product.price),
    length_cm: Number(product.length) || null,
    weight_kg: Number(product.weight) || null,
    stock: Number(product.stock),
    image_url: product.image_url || null,
    color: product.color || "#d8d3c3",
    is_active: true,
  };
}

export async function fetchAdminProducts() {
  const { data, error } = await supabase
    .from("products")
    .select("id,name,category,detail,price,length_cm,weight_kg,stock,image_url,color")
    .order("name");
  if (error) throw error;
  return data.map(mapProduct);
}

export async function saveAdminProduct(product) {
  const query = product.id
    ? supabase.from("products").update(productPayload(product)).eq("id", product.id)
    : supabase.from("products").insert(productPayload(product));
  const { data, error } = await query
    .select("id,name,category,detail,price,length_cm,weight_kg,stock,image_url,color")
    .single();
  if (error) throw error;
  return mapProduct(data);
}

export async function deleteAdminProduct(productId) {
  const { error } = await supabase.from("products").delete().eq("id", productId);
  if (error) throw error;
}

export async function fetchAdminCustomers() {
  const { data, error } = await supabase
    .from("profiles")
    .select("id,email,full_name,role,created_at")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function fetchAdminOrders() {
  const { data: orders, error } = await supabase
    .from("orders")
    .select("id,user_id,status,payment_status,subtotal,shipping,total,shipping_address,created_at,order_items(product_name,unit_price,quantity)")
    .order("created_at", { ascending: false });
  if (error) throw error;
  if (!orders.length) return [];
  const userIds = [...new Set(orders.map((order) => order.user_id))];
  const { data: profiles, error: profilesError } = await supabase
    .from("profiles")
    .select("id,full_name,email")
    .in("id", userIds);
  if (profilesError) throw profilesError;
  const profileById = new Map(profiles.map((profile) => [profile.id, profile]));
  return orders.map((order) => ({ ...order, profiles: profileById.get(order.user_id) }));
}

export async function updateAdminOrderStatus(orderId, status) {
  const { error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", orderId);
  if (error) throw error;
}
