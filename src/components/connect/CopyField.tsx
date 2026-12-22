"use client";
import { useEffect, useState } from "react";
import { copyText } from "@/lib/copyText";

/** The connector address on whatever host serves the page, with a copy button. */
export function CopyField({ path, copy, copied }: { path: string; copy: string; copied: string }) {
  const [url, setUrl] = useState(`https://behestcare.vercel.app${path}`);
  const [done, setDone] = useState(false);
  useEffect(() => setUrl(`${location.origin}${path}`), [path]);
  const onCopy = async () => {
    if (await copyText(url)) { setDone(true); setTimeout(() => setDone(false), 1800); }
  };
  return (
    <div className="flex items-stretch overflow-hidden rounded-md border-2 border-foreground bg-card">
      <code className="min-w-0 flex-1 break-all px-3 py-3 font-mono text-sm sm:text-base">{url}</code>
      <button type="button" onClick={onCopy} className="shrink-0 bg-foreground px-4 text-sm font-bold text-background">{done ? copied : copy}</button>
    </div>
  );
}
