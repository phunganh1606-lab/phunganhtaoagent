import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatVnd } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";

const statusLabel: Record<OrderStatus, string> = {
  pending_payment: "Chờ thanh toán",
  paid: "Đã thanh toán",
  cancelled: "Đã huỷ",
};

interface OrderItemRow {
  id: string;
  quantity: number;
  unit_price: number;
  products: { id: string; name: string; image_url: string | null; type: string; content_url: string | null } | null;
}

interface OrderRow {
  id: string;
  order_code: string;
  status: OrderStatus;
  total_amount: number;
  created_at: string;
  order_items: OrderItemRow[];
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: orders } = await supabase
    .from("orders")
    .select("id, order_code, status, total_amount, created_at, order_items(id, quantity, unit_price, products(id, name, image_url, type, content_url))")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const allOrders = (orders ?? []) as unknown as OrderRow[];

  const ownedDigitalProducts = new Map<string, { name: string; image_url: string | null; content_url: string | null }>();
  for (const order of allOrders) {
    if (order.status !== "paid") continue;
    for (const item of order.order_items) {
      if (item.products?.type === "digital") {
        ownedDigitalProducts.set(item.products.id, {
          name: item.products.name,
          image_url: item.products.image_url,
          content_url: item.products.content_url,
        });
      }
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="mb-2 text-2xl font-semibold text-emerald-950">
        Sản phẩm của tôi
      </h1>
      <p className="mb-8 text-emerald-900/70">
        Các bộ công thức pha chế bạn đã sở hữu.
      </p>

      {ownedDigitalProducts.size > 0 ? (
        <div className="mb-14 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from(ownedDigitalProducts.entries()).map(([id, product]) => (
            <div
              key={id}
              className="flex flex-col overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-sm"
            >
              <div className="flex aspect-square items-center justify-center bg-gradient-to-br from-emerald-100 to-emerald-200 text-5xl">
                📖
              </div>
              <div className="flex flex-1 flex-col gap-3 p-4">
                <h3 className="font-semibold text-emerald-950">{product.name}</h3>
                {product.content_url ? (
                  <a
                    href={product.content_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-auto rounded-full bg-emerald-900 px-4 py-2 text-center text-sm font-medium text-white hover:bg-emerald-800"
                  >
                    Mở nội dung
                  </a>
                ) : (
                  <p className="mt-auto text-sm text-emerald-900/60">
                    Nội dung sẽ sớm được cập nhật.
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="mb-14 text-emerald-900/60">
          Bạn chưa sở hữu bộ công thức nào.{" "}
          <Link href="/#cong-thuc" className="underline">
            Xem các bộ công thức
          </Link>
          .
        </p>
      )}

      <h2 className="mb-4 text-xl font-semibold text-emerald-950">
        Lịch sử đơn hàng
      </h2>
      {allOrders.length > 0 ? (
        <div className="flex flex-col gap-3">
          {allOrders.map((order) => (
            <Link
              key={order.id}
              href={`/orders/${order.order_code}`}
              className="flex items-center justify-between rounded-xl border border-emerald-900/10 bg-white p-4 hover:border-emerald-900/30"
            >
              <div>
                <p className="font-medium text-emerald-950">#{order.order_code}</p>
                <p className="text-sm text-emerald-900/60">
                  {new Date(order.created_at).toLocaleString("vi-VN")}
                </p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-emerald-950">{formatVnd(order.total_amount)}</p>
                <p className="text-sm text-emerald-900/70">{statusLabel[order.status]}</p>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <p className="text-emerald-900/60">Bạn chưa có đơn hàng nào.</p>
      )}
    </div>
  );
}
