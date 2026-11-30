import type { MediaAsset, Post } from "@prisma/client";

export type PostWithMedia = Post & { media: MediaAsset[] };

export const STATUS_LABEL: Record<Post["status"], string> = {
  IDEA: "Ideia",
  DRAFT: "Rascunho",
  SCHEDULED: "Agendado",
  PUBLISHING: "Publicando…",
  PUBLISHED: "Publicado",
  FAILED: "Falhou",
};

export const STATUS_STYLE: Record<Post["status"], string> = {
  IDEA: "bg-zinc-100 text-zinc-600",
  DRAFT: "bg-amber-100 text-amber-800",
  SCHEDULED: "bg-blue-100 text-blue-800",
  PUBLISHING: "bg-purple-100 text-purple-800",
  PUBLISHED: "bg-emerald-100 text-emerald-800",
  FAILED: "bg-red-100 text-red-800",
};

export const TYPE_LABEL: Record<Post["type"], string> = {
  FEED: "Feed",
  CAROUSEL: "Carrossel",
  REEL: "Reel",
  STORY: "Story",
};

export const fmtDate = (d: Date | null) =>
  d
    ? d.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" })
    : "sem data";

export function Thumb({ media, className = "" }: { media?: MediaAsset; className?: string }) {
  if (!media) return <div className={`bg-zinc-100 ${className}`} />;
  return media.kind === "VIDEO" ? (
    <video src={media.url} muted playsInline preload="metadata" className={`object-cover ${className}`} />
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={media.url} alt="" className={`object-cover ${className}`} />
  );
}
