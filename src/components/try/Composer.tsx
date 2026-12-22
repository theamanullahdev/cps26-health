"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Props = { placeholder: string; send: string; busy: boolean; onSend: (t: string) => void; picker?: React.ReactNode };

export function Composer({ placeholder, send, busy, onSend, picker }: Props) {
  const [text, setText] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (!t || busy) return;
    onSend(t.slice(0, 600));
    setText("");
  };
  return (
    <form onSubmit={submit} className="border-t-2 border-foreground/10 bg-background px-4 py-3 sm:px-6">
      {picker && <div className="mx-auto mb-2 max-w-4xl">{picker}</div>}
      <div className="mx-auto flex max-w-4xl gap-2">
        <Input value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} maxLength={600} aria-label={placeholder}
          className="h-12 flex-1 border-2 border-foreground/25 bg-card text-base focus-visible:border-foreground" />
        <Button type="submit" size="xl" disabled={busy || !text.trim()}>{send}</Button>
      </div>
    </form>
  );
}
