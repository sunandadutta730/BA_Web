import { supabase } from "./supabase.js";

export async function fetchProducts() {
  const { data, error } = await supabase
    .from("products")
    .select("id,name,category,detail,price,length_cm,weight_kg,stock,image_url,color")
    .eq("is_active", true)
    .order("name");
  if (error) throw error;
  return data;
}

export async function fetchCustomerProfile(userId) {
  const { data, error } = await supabase
    .from("profiles")
    .select("id,email,full_name,role")
    .eq("id", userId)
    .single();
  if (error) throw error;
  return data;
}

export async function updateCustomerName(userId, fullName) {
  const { data, error } = await supabase
    .from("profiles")
    .update({ full_name: fullName })
    .eq("id", userId)
    .select("id,email,full_name,role")
    .single();
  if (error) throw error;
  return data;
}

export async function fetchDefaultAddress(userId) {
  const { data, error } = await supabase
    .from("addresses")
    .select("id,recipient_name,line1,line2,city,region,postal_code,country,is_default")
    .eq("user_id", userId)
    .eq("is_default", true)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function saveDefaultAddress(userId, address) {
  const { data: existing, error: readError } = await supabase
    .from("addresses")
    .select("id")
    .eq("user_id", userId)
    .eq("is_default", true)
    .maybeSingle();
  if (readError) throw readError;

  const payload = { ...address, user_id: userId, is_default: true };
  const query = existing
    ? supabase.from("addresses").update(payload).eq("id", existing.id)
    : supabase.from("addresses").insert(payload);
  const { data, error } = await query
    .select("id,recipient_name,line1,line2,city,region,postal_code,country,is_default")
    .single();
  if (error) throw error;
  return data;
}

export async function fetchCart(userId) {
  const { data, error } = await supabase
    .from("cart_items")
    .select("quantity,product:products(id,name,category,detail,price,stock,image_url,color)")
    .eq("user_id", userId);
  if (error) throw error;
  return data.filter((row) => row.product).map((row) => ({ ...row.product, quantity: row.quantity }));
}

export async function saveCartItem(userId, productId, quantity) {
  const { error } = await supabase
    .from("cart_items")
    .upsert({ user_id: userId, product_id: productId, quantity }, { onConflict: "user_id,product_id" });
  if (error) throw error;
}

export async function deleteCartItem(userId, productId) {
  const { error } = await supabase
    .from("cart_items")
    .delete()
    .eq("user_id", userId)
    .eq("product_id", productId);
  if (error) throw error;
}

export async function fetchCustomerOrders(userId) {
  const { data, error } = await supabase
    .from("orders")
    .select("id,status,payment_status,subtotal,shipping,total,shipping_address,created_at,order_items(product_name,unit_price,quantity)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function createOrder(addressId) {
  const { data, error } = await supabase.rpc("place_order", { p_address_id: addressId });
  if (error) throw error;
  return data;
}
