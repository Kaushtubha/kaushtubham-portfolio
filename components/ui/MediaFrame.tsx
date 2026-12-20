import Link from "next/link";
import Image from "next/image";
import { existsSync } from "node:fs";
import path from "node:path";

type Media = { src: string; poster?: string; kind?: "image" | "video"; alt: string };

// Server component: shows a neutral placeholder until the captured media file exists in /public.
export default function MediaFrame({
  media,
  href,
  tone,
  priority = false,
  sizes = "(max-width: 900px) 100vw, 50vw",
}: {
  media: Media;
  href?: string;
  tone?: string;
  priority?: boolean;
  sizes?: string;
}) {
  const file = path.join(process.cwd(), "public", media.src);
  const has = existsSync(file);
  const inner = has ? (
    media.kind === "video" ? (
      <video src={media.src} poster={media.poster} muted loop playsInline autoPlay preload="none" aria-label={media.alt} />
    ) : (
      <Image src={media.src} alt={media.alt} width={2400} height={1500} sizes={sizes} priority={priority} quality={80} />
    )
  ) : (
    <div className="placeholder" style={{ width: "100%", height: "100%" }} role="img" aria-label={media.alt} />
  );

  if (!href) return <div className="frame">{inner}</div>;
  return (
    <Link href={href} className="frame" style={{ display: "block" }} data-cursor="Open" data-flood={tone}>
      {inner}
    </Link>
  );
}
