"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navItems, type NavItem } from "@/config/site";
import { cn } from "@/lib/utils";

const iconColours: Record<NavItem["icon"], string> = {
  quizzes: "bg-planks",
  leaderboard: "bg-gold",
  builder: "bg-stone-light",
  profile: "bg-diamond",
  admin: "bg-redstone",
};

/** Hotbar-style navigation: fixed to the bottom on phones, a row under the header on desktop. */
export function Hotbar({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();
  const items = navItems.filter((item) => !item.adminOnly || isAdmin);

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t-4 border-black bg-ink/95 pb-[env(safe-area-inset-bottom)] sm:static sm:border-t-0 sm:bg-transparent sm:pb-0"
    >
      <ul className="mx-auto flex max-w-3xl justify-center gap-1 p-1.5 sm:gap-2 sm:p-0">
        {items.map((item, index) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <li key={item.href} className="flex-1 sm:flex-none">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex flex-col items-center gap-1 bg-stone-dark/80 px-2 py-1.5 text-[10px] tracking-wider uppercase outline outline-3 outline-black sm:min-w-24 sm:px-3 sm:text-xs",
                  active ? "outline-white" : "hover:bg-stone",
                )}
              >
                <span className="absolute top-0.5 left-1 hidden text-[8px] opacity-60 sm:block">
                  {index + 1}
                </span>
                <span
                  aria-hidden
                  className={cn("size-4 outline outline-2 outline-black", iconColours[item.icon])}
                />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
