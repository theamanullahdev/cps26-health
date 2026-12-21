"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Props = { placeholder: string; send: string; busy: boolean; onSend: (t: string) => void };

export function Composer({ placeholder, send, busy, onSend }: Props) {
  const [text, setText] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (!t || busy) return;
    onSend(t.slice(0, 600));
    setText("");
  };
  return (
    <form onSubmit={submit} className="sticky bottom-0 z-10 -mx-4 flex gap-2 border-t-2 border-foreground bg-background p-3 sm:mx-0 sm:px-0">
      <Input value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} maxLength={600}
        className="h-12 flex-1 border-2 border-foreground bg-card text-base" />
      <Button type="submit" size="xl" disabled={busy || !text.trim()}>{send}</Button>
    </form>
  );
}
