import type { MediaAsset, Post } from "@prisma/client";

const GRAPH = `https://graph.facebook.com/${process.env.IG_GRAPH_VERSION ?? "v21.0"}`;

async function call(path: string, params: Record<string, string>, method: "GET" | "POST" = "POST") {
  const body = new URLSearchParams({ ...params, access_token: process.env.IG_ACCESS_TOKEN! });
  const res = await fetch(method === "GET" ? `${GRAPH}${path}?${body}` : `${GRAPH}${path}`, {
    method,
    body: method === "POST" ? body : undefined,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json?.error?.message ?? `Instagram API ${res.status}`);
  return json as Record<string, string>;
}

// Vídeos/Reels são processados de forma assíncrona: só dá para publicar quando status = FINISHED.
async function waitUntilReady(containerId: string) {
  for (let i = 0; i < 40; i++) {
    const { status_code } = await call(`/${containerId}`, { fields: "status_code" }, "GET");
    if (status_code === "FINISHED") return;
    if (status_code === "ERROR" || status_code === "EXPIRED") throw new Error(`Container ${status_code}`);
    await new Promise((r) => setTimeout(r, 3000));
  }
  throw new Error("Tempo esgotado processando a mídia");
}

const mediaParams = (m: MediaAsset, asReelOrStory?: "REELS" | "STORIES"): Record<string, string> =>
  m.kind === "VIDEO"
    ? { video_url: m.url, media_type: asReelOrStory ?? "VIDEO" }
    : { image_url: m.url, ...(asReelOrStory === "STORIES" ? { media_type: "STORIES" } : {}) };

/** Cria o container de mídia e publica. Retorna o ID da mídia publicada no Instagram. */
export async function publishToInstagram(post: Post & { media: MediaAsset[] }): Promise<string> {
  const igId = process.env.IG_USER_ID;
  if (!igId || !process.env.IG_ACCESS_TOKEN) throw new Error("IG_USER_ID / IG_ACCESS_TOKEN não configurados");
  const media = [...post.media].sort((a, b) => a.position - b.position);
  if (media.length === 0) throw new Error("Post sem mídia");

  let creationId: string;
  if (post.type === "CAROUSEL") {
    if (media.length < 2) throw new Error("Carrossel precisa de 2 a 10 mídias");
    const children: string[] = [];
    for (const m of media.slice(0, 10)) {
      const c = await call(`/${igId}/media`, { ...mediaParams(m), is_carousel_item: "true" });
      await waitUntilReady(c.id);
      children.push(c.id);
    }
    creationId = (
      await call(`/${igId}/media`, { media_type: "CAROUSEL", children: children.join(","), caption: post.caption })
    ).id;
  } else if (post.type === "REEL") {
    creationId = (await call(`/${igId}/media`, { ...mediaParams(media[0], "REELS"), caption: post.caption })).id;
  } else if (post.type === "STORY") {
    creationId = (await call(`/${igId}/media`, mediaParams(media[0], "STORIES"))).id;
  } else {
    creationId = (await call(`/${igId}/media`, { ...mediaParams(media[0]), caption: post.caption })).id;
  }

  await waitUntilReady(creationId);
  return (await call(`/${igId}/media_publish`, { creation_id: creationId })).id;
}
