"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/lib/cart-context";
import { formatVnd } from "@/lib/format";
import { createOrder } from "@/app/actions";

export default function CheckoutPage() {
  const { items, totalAmount, clear } = useCart();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ customerName: "", customerPhone: "", note: "" });

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-20 text-center">
        <h1 className="mb-3 text-2xl font-semibold text-emerald-950">
          Giỏ hàng đang trống
        </h1>
        <Link
          href="/"
          className="rounded-full bg-emerald-900 px-6 py-3 font-medium text-white hover:bg-emerald-800"
        >
          Quay lại trang sản phẩm
        </Link>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.customerName.trim() || !form.customerPhone.trim()) {
      setError("Vui lòng nhập đầy đủ họ tên và số điện thoại.");
      return;
    }

    startTransition(async () => {
      const result = await createOrder({
        customerName: form.customerName.trim(),
        customerPhone: form.customerPhone.trim(),
        note: form.note.trim() || undefined,
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.price,
        })),
      });

      if (result?.error) {
        setError(result.error);
        return;
      }

      // createOrder redirects on success; clear cart and let the redirect happen.
      clear();
      router.refresh();
    });
  };

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="mb-8 text-2xl font-semibold text-emerald-950">
        Thông tin đặt hàng
      </h1>

      <div className="mb-8 rounded-xl border border-emerald-900/10 bg-white p-4">
        {items.map((item) => (
          <div key={item.productId} className="flex justify-between py-1 text-sm">
            <span>
              {item.name} × {item.quantity}
            </span>
            <span>{formatVnd(item.price * item.quantity)}</span>
          </div>
        ))}
        <div className="mt-2 flex justify-between border-t border-emerald-900/10 pt-2 font-semibold">
          <span>Tổng cộng</span>
          <span>{formatVnd(totalAmount)}</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-emerald-900">
            Họ và tên
          </label>
          <input
            type="text"
            value={form.customerName}
            onChange={(e) => setForm({ ...form, customerName: e.target.value })}
            className="w-full rounded-lg border border-emerald-900/20 px-4 py-2 focus:border-emerald-700 focus:outline-none"
            required
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-emerald-900">
            Số điện thoại
          </label>
          <input
            type="tel"
            value={form.customerPhone}
            onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
            className="w-full rounded-lg border border-emerald-900/20 px-4 py-2 focus:border-emerald-700 focus:outline-none"
            required
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-emerald-900">
            Ghi chú (không bắt buộc)
          </label>
          <textarea
            value={form.note}
            onChange={(e) => setForm({ ...form, note: e.target.value })}
            rows={3}
            className="w-full rounded-lg border border-emerald-900/20 px-4 py-2 focus:border-emerald-700 focus:outline-none"
          />
        </div>

        {error && <p className="text-sm text-red-700">{error}</p>}

        <button
          type="submit"
          disabled={isPending}
          className="rounded-full bg-emerald-900 px-6 py-3 font-medium text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          {isPending ? "Đang tạo đơn..." : "Tạo đơn & nhận mã QR chuyển khoản"}
        </button>
      </form>
    </div>
  );
}
