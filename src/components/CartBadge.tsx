"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart-context";

export function CartBadge() {
  const { totalCount } = useCart();

  return (
    <Link
      href="/cart"
      className="relative inline-flex items-center gap-2 rounded-full border border-emerald-800/20 px-4 py-2 text-sm font-medium text-emerald-900 hover:bg-emerald-50"
    >
      Giỏ hàng
      {totalCount > 0 && (
        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-700 px-1 text-xs font-semibold text-white">
          {totalCount}
        </span>
      )}
    </Link>
  );
}
