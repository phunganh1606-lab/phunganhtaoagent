"use client";

import { useTransition } from "react";
import { confirmOrderPaid, cancelOrder } from "@/app/actions";

export function AdminOrderActions({ orderId }: { orderId: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex gap-2">
      <button
        disabled={isPending}
        onClick={() => startTransition(() => { void confirmOrderPaid(orderId); })}
        className="rounded-full bg-emerald-900 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-60"
      >
        Xác nhận đã thanh toán
      </button>
      <button
        disabled={isPending}
        onClick={() => startTransition(() => { void cancelOrder(orderId); })}
        className="rounded-full border border-red-700/30 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-60"
      >
        Huỷ đơn
      </button>
    </div>
  );
}
