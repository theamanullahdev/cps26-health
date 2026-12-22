"use client";
import Link from "next/link";
import { useState } from "react";
import { Logo } from "@/components/brand/Mark";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import type { NavItem } from "@/content/site";
import { MoreMenu } from "./MoreMenu";
import { NavLinks } from "./NavLinks";

type Props = { name: string; items: NavItem[]; more: string };

/** Desktop: the links that fit, the rest under More, the main action last. Phone: a shadcn Sheet drops under the bar; the bar stays on top so its button closes it. */
export function SiteNav({ name, items, more }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <header className="fixed inset-x-0 top-0 z-[60] h-14 border-b-2 border-foreground bg-background">
        <Link href="/" aria-label={name} onClick={() => setOpen(false)} className="absolute left-4 top-0 flex h-14 items-center">
          <Logo name={name} />
        </Link>
        <nav aria-label="Main" className="absolute inset-y-0 right-3 hidden items-center gap-1 md:flex">
          <NavLinks items={items.filter((i) => !("primary" in i))} />
          <MoreMenu items={items} label={more} />
          <NavLinks items={items.filter((i) => "primary" in i)} />
        </nav>
        <button
          type="button"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((o) => !o)}
          className="absolute right-1 top-1 grid size-12 place-items-center md:hidden"
        >
          <span className="relative block h-3.5 w-6">
            <span className={`absolute left-0 h-0.5 w-6 bg-current transition-all duration-200 ${open ? "top-1.5 rotate-45" : "top-0"}`} />
            <span className={`absolute left-0 h-0.5 w-6 bg-current transition-all duration-200 ${open ? "top-1.5 -rotate-45" : "top-3"}`} />
          </span>
        </button>
      </header>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="top" showCloseButton={false} className="h-[calc(100svh-3.5rem)] gap-0 border-0 bg-background p-0 data-[side=top]:top-14 data-[side=top]:h-[calc(100svh-3.5rem)] md:hidden">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SheetDescription className="sr-only">Site navigation</SheetDescription>
          <nav aria-label="Menu" className="flex flex-col">
            <NavLinks items={items} stacked onNavigate={() => setOpen(false)} />
          </nav>
        </SheetContent>
      </Sheet>
    </>
  );
}
