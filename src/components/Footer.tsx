export function Footer() {
  const shopName = process.env.NEXT_PUBLIC_SHOP_NAME || "Matcha & Trà";

  return (
    <footer className="border-t border-emerald-900/10 bg-[#faf7f0] py-10">
      <div className="mx-auto max-w-6xl px-6 text-sm text-emerald-900/70">
        <p>© {new Date().getFullYear()} {shopName}. Trân trọng cảm ơn bạn đã ủng hộ.</p>
      </div>
    </footer>
  );
}
