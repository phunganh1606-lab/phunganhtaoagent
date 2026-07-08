"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export interface CreateOrderItemInput {
  productId: string;
  quantity: number;
  unitPrice: number;
}

function generateOrderCode() {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `MC${stamp}${rand}`;
}

export async function createOrder(input: {
  customerName: string;
  customerPhone: string;
  note?: string;
  items: CreateOrderItemInput[];
}) {
  if (input.items.length === 0) {
    return { error: "Giỏ hàng đang trống." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Bạn cần đăng nhập trước khi đặt hàng." };
  }

  const totalAmount = input.items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const orderCode = generateOrderCode();

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      order_code: orderCode,
      user_id: user.id,
      status: "pending_payment",
      total_amount: totalAmount,
      customer_name: input.customerName,
      customer_phone: input.customerPhone,
      note: input.note || null,
    })
    .select()
    .single();

  if (orderError || !order) {
    return { error: orderError?.message ?? "Không tạo được đơn hàng." };
  }

  const { error: itemsError } = await supabase.from("order_items").insert(
    input.items.map((item) => ({
      order_id: order.id,
      product_id: item.productId,
      quantity: item.quantity,
      unit_price: item.unitPrice,
    }))
  );

  if (itemsError) {
    return { error: itemsError.message };
  }

  redirect(`/orders/${orderCode}`);
}

export async function confirmOrderPaid(orderId: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("orders")
    .update({ status: "paid" })
    .eq("id", orderId);

  if (error) return { error: error.message };
  revalidatePath("/admin/orders");
  return { error: null };
}

export async function cancelOrder(orderId: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("orders")
    .update({ status: "cancelled" })
    .eq("id", orderId);

  if (error) return { error: error.message };
  revalidatePath("/admin/orders");
  return { error: null };
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
