import qrcode from "qrcode-generator";
import { site } from "@/content/site";

type Props = { className?: string; label: string };

/** The only QR in the project: the live chat on the public site, whatever host serves this page. */
export function Qr({ className, label }: Props) {
  const qr = qrcode(0, "M");
  qr.addData(site.tryUrl);
  qr.make();
  const svg = qr.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
  return <div role="img" aria-label={label} className={className} dangerouslySetInnerHTML={{ __html: svg }} />;
}
