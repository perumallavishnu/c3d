import Link from "next/link";
import { cookies } from "next/headers";
import { Heart, MagnifyingGlass, ShoppingBagOpen, UserCircle } from "@phosphor-icons/react/dist/ssr";
import { GUEST_CART_COOKIE, parseGuestCart } from "@/lib/guest-cart";
import { Logo } from "@/components/Logo";
import { NavLinks } from "@/components/NavLinks";
import { getUser } from "@/lib/session";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { brand } from "@/lib/brand";

export async function Header() {
  const [user, settings] = await Promise.all([getUser(), getSettings()]);
  const count = user ? await db.cartItem.aggregate({ where: { userId: user.id }, _sum: { quantity: true } }) : null;
  const items = user ? (count?._sum.quantity ?? 0) : parseGuestCart((await cookies()).get(GUEST_CART_COOKIE)?.value).reduce((n, i) => n + i.q, 0);
  const admin = user?.role === "ADMIN";
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper">
      {settings.announcement ? (
        <p className="truncate bg-ink px-4 py-2 text-center text-[10.5px] font-medium uppercase tracking-[0.1em] text-paper sm:py-2.5 sm:text-[11.5px] sm:tracking-[0.14em]">{settings.announcement}</p>
      ) : null}
      <div className="mx-auto flex h-[60px] max-w-[1320px] md:h-[72px] items-center gap-10 px-[var(--gutter)]">
        <Link href="/" aria-label={`${brand.name} home`} className="logo-link">
          <Logo className="h-[34px] w-auto text-ink md:h-[42px]" />
        </Link>
        <NavLinks admin={admin} variant="desktop" />
        <div className="ml-auto flex items-center gap-0.5 sm:gap-1">
          <Link href="/search" className="draw inline-flex h-11 items-center gap-2 px-2 text-[14px] font-medium" aria-label="Search">
            <MagnifyingGlass size={21} weight="light" aria-hidden="true" />
          </Link>
          {user ? (
            <Link href="/wishlist" className="draw hidden h-11 items-center px-2 sm:inline-flex" aria-label="Wishlist">
              <Heart size={21} weight="light" aria-hidden="true" />
            </Link>
          ) : null}
          <Link href={user ? "/account" : "/login"} className="draw inline-flex h-11 items-center gap-2 px-2 text-[14px] font-medium">
            <UserCircle size={22} weight="light" aria-hidden="true" />
            <span className="hidden sm:inline">{user ? (user.name?.split(" ")[0] ?? "Account") : "Sign in"}</span>
            <span className="sr-only sm:hidden">{user ? "Account" : "Sign in"}</span>
          </Link>
          <Link href="/cart" className="draw relative inline-flex h-11 items-center gap-2 px-2 text-[14px] font-medium" aria-label={`Cart, ${items} ${items === 1 ? "item" : "items"}`}>
            <ShoppingBagOpen size={22} weight="light" aria-hidden="true" />
            <span className="hidden sm:inline">Cart</span>
            {items > 0 ? <span className="num grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1.5 text-[11px] font-bold text-white">{items}</span> : null}
          </Link>
        </div>
      </div>
      <NavLinks admin={admin} variant="mobile" />
    </header>
  );
}
