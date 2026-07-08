import { formatVnd } from "@/lib/format";
import { AddToCartButton } from "@/components/AddToCartButton";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-sm">
      <div className="flex aspect-square items-center justify-center bg-gradient-to-br from-emerald-100 to-emerald-200 text-5xl">
        {product.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.image_url} alt={product.name} className="h-full w-full object-cover" />
        ) : (
          <span>{product.type === "digital" ? "📖" : "🍵"}</span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="font-semibold text-emerald-950">{product.name}</h3>
        {product.description && (
          <p className="line-clamp-2 flex-1 text-sm text-emerald-900/70">
            {product.description}
          </p>
        )}
        <p className="text-lg font-semibold text-emerald-800">
          {formatVnd(product.price)}
        </p>
        <AddToCartButton product={product} />
      </div>
    </div>
  );
}
