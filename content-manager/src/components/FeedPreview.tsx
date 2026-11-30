import { PostWithMedia, STATUS_LABEL, Thumb, TYPE_LABEL } from "./ui";

// Stories não aparecem na grade do perfil, então ficam de fora da prévia.
export function FeedPreview({ posts }: { posts: PostWithMedia[] }) {
  const grid = posts
    .filter((p) => p.type !== "STORY" && p.status !== "IDEA")
    .sort((a, b) => +(b.scheduledAt ?? b.publishedAt ?? b.createdAt) - +(a.scheduledAt ?? a.publishedAt ?? a.createdAt));

  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold">Prévia do feed</h2>
      <div className="mx-auto grid max-w-md grid-cols-3 gap-0.5 rounded-xl bg-white p-0.5 shadow-sm">
        {grid.length === 0 && <p className="col-span-3 p-8 text-center text-sm text-zinc-500">Nada na grade ainda.</p>}
        {grid.map((p) => {
          const planned = p.status !== "PUBLISHED";
          return (
            <div key={p.id} className="relative aspect-[3/4] overflow-hidden bg-zinc-100">
              <Thumb media={p.media[0]} className="h-full w-full" />
              {planned && <div className="absolute inset-0 bg-white/40 ring-2 ring-inset ring-blue-400/70" />}
              <span className="absolute left-1 top-1 rounded bg-black/60 px-1 text-[10px] text-white">
                {TYPE_LABEL[p.type]}
              </span>
              {planned && (
                <span className="absolute bottom-1 left-1 rounded bg-white/90 px-1 text-[10px] font-medium">
                  {STATUS_LABEL[p.status]}
                </span>
              )}
            </div>
          );
        })}
      </div>
      <p className="mt-2 text-center text-xs text-zinc-500">Contorno azul = ainda não publicado.</p>
    </section>
  );
}
