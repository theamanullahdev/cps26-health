"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/content/site";
import { cn } from "@/lib/utils";

type Props = { items: NavItem[]; stacked?: boolean; onNavigate?: () => void };

/** In the bar, a link shows from its width up; below that it lives in the More menu. (Full class names, for Tailwind.) */
export const inlineFrom = { md: "md:flex", lg: "lg:flex", xl: "xl:flex" } as const;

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
          "items-center font-bold transition-colors",
          stacked ? "flex" : cn("hidden", inlineFrom[item.at as keyof typeof inlineFrom]),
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
