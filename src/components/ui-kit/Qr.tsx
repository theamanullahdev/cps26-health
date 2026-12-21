"use client";
import qrcode from "qrcode-generator";
import { useEffect, useState } from "react";

type Props = { path: string; className?: string; label: string };

/** QR for a path on whatever host is serving the page (localhost now, the live URL later). */
export function Qr({ path, className, label }: Props) {
  const [svg, setSvg] = useState("");
  useEffect(() => {
    const qr = qrcode(0, "M");
    qr.addData(new URL(path, location.origin).toString());
    qr.make();
    setSvg(qr.createSvgTag({ cellSize: 6, margin: 2, scalable: true }));
  }, [path]);
  return <div role="img" aria-label={label} className={className} dangerouslySetInnerHTML={{ __html: svg }} />;
}
