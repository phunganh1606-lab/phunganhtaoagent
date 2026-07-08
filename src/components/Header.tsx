import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { CartBadge } from "@/components/CartBadge";
import { signOutAction } from "@/app/actions";

export async function Header() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let isAdmin = false;
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("is_admin")
      .eq("id", user.id)
      .single();
    isAdmin = profile?.is_admin ?? false;
  }

  const shopName = process.env.NEXT_PUBLIC_SHOP_NAME || "Matcha & Trà";

  return (
    <header className="sticky top-0 z-20 border-b border-emerald-900/10 bg-[#faf7f0]/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="text-xl font-semibold tracking-tight text-emerald-950">
          🍵 {shopName}
        </Link>

        <nav className="flex items-center gap-3">
          <Link
            href="/"
            className="hidden text-sm font-medium text-emerald-900/80 hover:text-emerald-950 sm:inline"
          >
            Sản phẩm
          </Link>
          {user && (
            <Link
              href="/dashboard"
              className="hidden text-sm font-medium text-emerald-900/80 hover:text-emerald-950 sm:inline"
            >
              Sản phẩm của tôi
            </Link>
          )}
          {isAdmin && (
            <Link
              href="/admin/orders"
              className="hidden text-sm font-medium text-emerald-900/80 hover:text-emerald-950 sm:inline"
            >
              Quản lý đơn
            </Link>
          )}

          <CartBadge />

          {user ? (
            <form action={signOutAction}>
              <button
                type="submit"
                className="rounded-full bg-emerald-900 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
              >
                Đăng xuất
              </button>
            </form>
          ) : (
            <Link
              href="/login"
              className="rounded-full bg-emerald-900 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
            >
              Đăng nhập
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
