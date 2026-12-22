"use client";
import { useEffect, useState } from "react";

/** The address people should type, from whatever host serves the page (the live site, or a laptop on a hotspot). */
export function HostLabel({ path, fallback }: { path: string; fallback: string }) {
  const [text, setText] = useState(fallback);
  useEffect(() => setText(`${location.host}${path}`), [path]);
  return <>{text}</>;
}
