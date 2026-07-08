import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { ProductCard } from "@/components/ProductCard";
import type { Product } from "@/lib/types";

export default async function HomePage() {
  const supabase = await createClient();
  const { data: products } = await supabase
    .from("products")
    .select("*")
    .order("sort_order", { ascending: true });

  const drinks = (products ?? []).filter((p: Product) => p.type === "drink");
  const digitalKits = (products ?? []).filter((p: Product) => p.type === "digital");

  return (
    <div>
      <section className="bg-gradient-to-b from-emerald-100 to-[#faf7f0] px-6 py-20">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-6 text-center">
          <span className="rounded-full bg-emerald-900/10 px-4 py-1 text-sm font-medium text-emerald-900">
            Matcha nguyên chất · Trà thủ công
          </span>
          <h1 className="text-4xl font-bold tracking-tight text-emerald-950 sm:text-5xl">
            Món nước pha chế matcha &amp; trà, đậm vị chuẩn quán
          </h1>
          <p className="max-w-2xl text-lg text-emerald-900/80">
            Đặt các món nước yêu thích hoặc sở hữu trọn bộ công thức pha chế để
            tự tay thực hiện tại nhà.
          </p>
          <div className="flex gap-3">
            <a
              href="#san-pham"
              className="rounded-full bg-emerald-900 px-6 py-3 font-medium text-white hover:bg-emerald-800"
            >
              Xem sản phẩm
            </a>
            <a
              href="#cong-thuc"
              className="rounded-full border border-emerald-900/20 px-6 py-3 font-medium text-emerald-900 hover:bg-emerald-50"
            >
              Bộ công thức pha chế
            </a>
          </div>
        </div>
      </section>

      <section id="san-pham" className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="mb-2 text-2xl font-semibold text-emerald-950">
          Món nước
        </h2>
        <p className="mb-8 text-emerald-900/70">
          Pha chế theo yêu cầu, đặt trước để nhận tại quán.
        </p>
        {drinks.length > 0 ? (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {drinks.map((product: Product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <p className="text-emerald-900/60">Chưa có sản phẩm nào.</p>
        )}
      </section>

      <section id="cong-thuc" className="bg-emerald-950/[0.03] px-6 py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="mb-2 text-2xl font-semibold text-emerald-950">
            Bộ công thức pha chế
          </h2>
          <p className="mb-8 text-emerald-900/70">
            Mua một lần, sở hữu trọn đời — truy cập trong mục{" "}
            <Link href="/dashboard" className="underline">
              Sản phẩm của tôi
            </Link>{" "}
            sau khi thanh toán.
          </p>
          {digitalKits.length > 0 ? (
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
              {digitalKits.map((product: Product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <p className="text-emerald-900/60">Chưa có bộ công thức nào.</p>
          )}
        </div>
      </section>
    </div>
  );
}
