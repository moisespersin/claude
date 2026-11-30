import { deletePost, retryPost } from "@/app/actions";
import { PostWithMedia, STATUS_LABEL, STATUS_STYLE, Thumb, TYPE_LABEL, fmtDate } from "./ui";

export function Planner({ posts }: { posts: PostWithMedia[] }) {
  const sorted = [...posts].sort(
    (a, b) => +(a.scheduledAt ?? a.createdAt) - +(b.scheduledAt ?? b.createdAt),
  );
  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold">Planejamento</h2>
      <ul className="space-y-2">
        {sorted.length === 0 && <li className="text-sm text-zinc-500">Nenhum conteúdo planejado.</li>}
        {sorted.map((p) => (
          <li key={p.id} className="flex gap-3 rounded-xl bg-white p-3 shadow-sm">
            <Thumb media={p.media[0]} className="h-16 w-12 shrink-0 rounded" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="truncate font-medium">{p.title || p.caption.slice(0, 40) || "Sem título"}</span>
                <span className={`rounded px-1.5 py-0.5 text-xs ${STATUS_STYLE[p.status]}`}>{STATUS_LABEL[p.status]}</span>
                <span className="text-xs text-zinc-500">{TYPE_LABEL[p.type]}</span>
              </div>
              <p className="text-xs text-zinc-500">{fmtDate(p.scheduledAt)}</p>
              {p.error && <p className="mt-1 text-xs text-red-600">{p.error}</p>}
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1 text-xs">
              {p.status === "FAILED" && (
                <form action={retryPost.bind(null, p.id)}>
                  <button className="text-blue-600 hover:underline">Tentar de novo</button>
                </form>
              )}
              <form action={deletePost.bind(null, p.id)}>
                <button className="text-zinc-400 hover:text-red-600">Excluir</button>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
