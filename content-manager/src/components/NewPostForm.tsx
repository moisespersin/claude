import { createPost } from "@/app/actions";

const input = "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm";

export function NewPostForm() {
  return (
    <form action={createPost} className="space-y-3 rounded-xl bg-white p-4 shadow-sm">
      <h2 className="text-lg font-semibold">Novo conteúdo</h2>
      <input name="title" placeholder="Título interno (ex.: Promo botox)" className={input} />
      <div className="grid grid-cols-2 gap-3">
        <select name="type" className={input} defaultValue="FEED">
          <option value="FEED">Feed (imagem/vídeo)</option>
          <option value="CAROUSEL">Carrossel</option>
          <option value="REEL">Reel</option>
          <option value="STORY">Story</option>
        </select>
        <select name="status" className={input} defaultValue="IDEA">
          <option value="IDEA">Ideia</option>
          <option value="DRAFT">Rascunho</option>
          <option value="SCHEDULED">Agendar no Instagram</option>
        </select>
      </div>
      <input type="datetime-local" name="scheduledAt" className={input} />
      <textarea name="caption" rows={4} placeholder="Legenda (até 2.200 caracteres)" className={input} />
      <textarea
        name="mediaUrls"
        rows={3}
        placeholder={"URLs públicas da mídia, uma por linha\n(o Instagram precisa conseguir baixar o arquivo)"}
        className={input}
      />
      <button className="w-full rounded-lg bg-zinc-900 py-2 text-sm font-medium text-white hover:bg-zinc-700">
        Salvar
      </button>
    </form>
  );
}
