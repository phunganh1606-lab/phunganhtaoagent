"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart-context";
import { formatVnd } from "@/lib/format";

export default function CartPage() {
  const { items, setQuantity, removeItem, totalAmount } = useCart();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-20 text-center">
        <h1 className="mb-3 text-2xl font-semibold text-emerald-950">
          Giỏ hàng trống
        </h1>
        <p className="mb-6 text-emerald-900/70">
          Hãy chọn món nước hoặc bộ công thức bạn thích nhé.
        </p>
        <Link
          href="/"
          className="rounded-full bg-emerald-900 px-6 py-3 font-medium text-white hover:bg-emerald-800"
        >
          Quay lại trang sản phẩm
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="mb-8 text-2xl font-semibold text-emerald-950">
        Giỏ hàng của bạn
      </h1>

      <div className="flex flex-col gap-4">
        {items.map((item) => (
          <div
            key={item.productId}
            className="flex items-center gap-4 rounded-xl border border-emerald-900/10 bg-white p-4"
          >
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-2xl">
              🍵
            </div>
            <div className="flex-1">
              <p className="font-medium text-emerald-950">{item.name}</p>
              <p className="text-sm text-emerald-900/70">{formatVnd(item.price)}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setQuantity(item.productId, item.quantity - 1)}
                className="h-8 w-8 rounded-full border border-emerald-900/20 text-emerald-900 hover:bg-emerald-50"
                aria-label="Giảm số lượng"
              >
                −
              </button>
              <span className="w-6 text-center">{item.quantity}</span>
              <button
                onClick={() => setQuantity(item.productId, item.quantity + 1)}
                className="h-8 w-8 rounded-full border border-emerald-900/20 text-emerald-900 hover:bg-emerald-50"
                aria-label="Tăng số lượng"
              >
                +
              </button>
            </div>
            <button
              onClick={() => removeItem(item.productId)}
              className="text-sm text-red-700 hover:underline"
            >
              Xoá
            </button>
          </div>
        ))}
      </div>

      <div className="mt-8 flex items-center justify-between border-t border-emerald-900/10 pt-6">
        <p className="text-lg font-semibold text-emerald-950">
          Tổng cộng: {formatVnd(totalAmount)}
        </p>
        <Link
          href="/checkout"
          className="rounded-full bg-emerald-900 px-6 py-3 font-medium text-white hover:bg-emerald-800"
        >
          Tiến hành đặt hàng
        </Link>
      </div>
    </div>
  );
}
