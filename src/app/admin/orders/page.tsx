import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatVnd } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";
import { AdminOrderActions } from "@/components/AdminOrderActions";

const statusLabel: Record<OrderStatus, string> = {
  pending_payment: "Chờ thanh toán",
  paid: "Đã thanh toán",
  cancelled: "Đã huỷ",
};

interface OrderItemRow {
  id: string;
  quantity: number;
  unit_price: number;
  products: { name: string } | null;
}

interface OrderRow {
  id: string;
  order_code: string;
  status: OrderStatus;
  total_amount: number;
  customer_name: string;
  customer_phone: string;
  note: string | null;
  created_at: string;
  order_items: OrderItemRow[];
}

export default async function AdminOrdersPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .single();

  if (!profile?.is_admin) redirect("/dashboard");

  const { data: orders } = await supabase
    .from("orders")
    .select(
      "id, order_code, status, total_amount, customer_name, customer_phone, note, created_at, order_items(id, quantity, unit_price, products(name))"
    )
    .order("created_at", { ascending: false });

  const allOrders = (orders ?? []) as unknown as OrderRow[];

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="mb-8 text-2xl font-semibold text-emerald-950">
        Quản lý đơn hàng
      </h1>

      <div className="flex flex-col gap-4">
        {allOrders.map((order) => (
          <div key={order.id} className="rounded-xl border border-emerald-900/10 bg-white p-4">
            <div className="mb-2 flex items-center justify-between">
              <p className="font-semibold text-emerald-950">
                #{order.order_code} — {order.customer_name} ({order.customer_phone})
              </p>
              <span className="text-sm font-medium text-emerald-900/70">
                {statusLabel[order.status]}
              </span>
            </div>
            <div className="mb-2 text-sm text-emerald-900/70">
              {order.order_items.map((item) => (
                <div key={item.id}>
                  {item.products?.name ?? "Sản phẩm"} × {item.quantity} —{" "}
                  {formatVnd(item.unit_price * item.quantity)}
                </div>
              ))}
              {order.note && <p className="mt-1 italic">Ghi chú: {order.note}</p>}
            </div>
            <div className="flex items-center justify-between">
              <p className="font-semibold text-emerald-950">
                Tổng: {formatVnd(order.total_amount)}
              </p>
              {order.status === "pending_payment" && (
                <AdminOrderActions orderId={order.id} />
              )}
            </div>
          </div>
        ))}
        {allOrders.length === 0 && (
          <p className="text-emerald-900/60">Chưa có đơn hàng nào.</p>
        )}
      </div>
    </div>
  );
}
