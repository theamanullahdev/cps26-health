"use client";
import { ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { NavItem } from "@/content/site";
import { cn } from "@/lib/utils";

/** Each link is in this menu only while the bar is too narrow to show it. (Full class names, for Tailwind.) */
const menuUntil = { md: "md:hidden", lg: "lg:hidden", xl: "xl:hidden" } as const;
/** The menu itself disappears once every link fits. */
const hideFrom = { md: "md:hidden", lg: "lg:hidden", xl: "xl:hidden" } as const;
const order = ["md", "lg", "xl"] as const;

export function MoreMenu({ items, label }: { items: NavItem[]; label: string }) {
  const router = useRouter();
  const extra = items.filter((i) => i.at !== "md");
  if (!extra.length) return null;
  const last = order.reduce((m, b) => (extra.some((i) => i.at === b) ? b : m), "md" as (typeof order)[number]);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={cn("flex h-10 items-center gap-1 rounded-md px-3 text-sm font-bold hover:bg-secondary data-popup-open:bg-secondary", hideFrom[last])}>
        {label} <ChevronDown className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52 rounded-md border-2 border-foreground bg-background p-1 shadow-none ring-0">
        {extra.map((i) => (
          <DropdownMenuItem key={i.href} onClick={() => router.push(i.href)}
            className={cn("min-h-10 cursor-pointer px-3 font-bold", menuUntil[i.at as keyof typeof menuUntil])}>
            {i.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
