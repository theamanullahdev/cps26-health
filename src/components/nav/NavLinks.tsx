"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/content/site";
import { cn } from "@/lib/utils";

type Props = { items: NavItem[]; stacked?: boolean; onNavigate?: () => void };

export function NavLinks({ items, stacked, onNavigate }: Props) {
  const path = usePathname();
  return items.map((item) => {
    const active = item.href === path;
    const primary = "primary" in item && item.primary;
    return (
      <Link
        key={item.href}
        href={item.href}
        prefetch
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex items-center font-bold transition-colors",
          stacked
            ? "min-h-16 border-b-2 border-foreground/15 px-5 text-2xl uppercase display"
            : "h-10 rounded-md px-3 text-sm hover:bg-secondary",
          active && !stacked && "bg-secondary",
          primary && (stacked ? "bg-forest text-lime" : "bg-forest text-primary-foreground hover:bg-forest/90"),
        )}
      >
        {item.label}
      </Link>
    );
  });
}
