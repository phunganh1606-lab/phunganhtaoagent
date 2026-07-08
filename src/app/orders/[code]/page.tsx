import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatVnd } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";

const statusLabel: Record<OrderStatus, string> = {
  pending_payment: "Chờ thanh toán",
  paid: "Đã thanh toán",
  cancelled: "Đã huỷ",
};

const statusColor: Record<OrderStatus, string> = {
  pending_payment: "bg-amber-100 text-amber-800",
  paid: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-red-100 text-red-800",
};

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const supabase = await createClient();

  const { data: order } = await supabase
    .from("orders")
    .select("*, order_items(*, products(name, image_url))")
    .eq("order_code", code)
    .single();

  if (!order) notFound();

  const bankId = process.env.NEXT_PUBLIC_BANK_ID;
  const accountNo = process.env.NEXT_PUBLIC_BANK_ACCOUNT_NO;
  const accountName = process.env.NEXT_PUBLIC_BANK_ACCOUNT_NAME;

  const qrUrl =
    bankId && accountNo
      ? `https://img.vietqr.io/image/${bankId}-${accountNo}-compact2.png?amount=${order.total_amount}&addInfo=${encodeURIComponent(
          order.order_code
        )}&accountName=${encodeURIComponent(accountName ?? "")}`
      : null;

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-emerald-950">
          Đơn hàng #{order.order_code}
        </h1>
        <span
          className={`rounded-full px-3 py-1 text-sm font-medium ${statusColor[order.status as OrderStatus]}`}
        >
          {statusLabel[order.status as OrderStatus]}
        </span>
      </div>

      <div className="mb-6 rounded-xl border border-emerald-900/10 bg-white p-4">
        {(order.order_items ?? []).map(
          (item: {
            id: string;
            quantity: number;
            unit_price: number;
            products: { name: string } | null;
          }) => (
            <div key={item.id} className="flex justify-between py-1 text-sm">
              <span>
                {item.products?.name ?? "Sản phẩm"} × {item.quantity}
              </span>
              <span>{formatVnd(item.unit_price * item.quantity)}</span>
            </div>
          )
        )}
        <div className="mt-2 flex justify-between border-t border-emerald-900/10 pt-2 font-semibold">
          <span>Tổng cộng</span>
          <span>{formatVnd(order.total_amount)}</span>
        </div>
      </div>

      {order.status === "pending_payment" && (
        <div className="rounded-xl border border-emerald-900/10 bg-white p-6 text-center">
          <h2 className="mb-3 font-semibold text-emerald-950">
            Quét mã để chuyển khoản
          </h2>
          {qrUrl ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrUrl}
                alt="Mã QR chuyển khoản"
                className="mx-auto mb-3 w-64 rounded-lg border border-emerald-900/10"
              />
              <p className="text-sm text-emerald-900/70">
                Nội dung chuyển khoản:{" "}
                <span className="font-mono font-semibold">{order.order_code}</span>
              </p>
            </>
          ) : (
            <p className="text-sm text-red-700">
              Chưa cấu hình thông tin ngân hàng (NEXT_PUBLIC_BANK_ID /
              NEXT_PUBLIC_BANK_ACCOUNT_NO).
            </p>
          )}
          <p className="mt-4 text-sm text-emerald-900/70">
            Sau khi chuyển khoản, đơn sẽ được xác nhận trong ít phút. Bạn có thể
            theo dõi trạng thái tại{" "}
            <Link href="/dashboard" className="underline">
              Sản phẩm của tôi
            </Link>
            .
          </p>
        </div>
      )}
    </div>
  );
}
