import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { publishToInstagram } from "@/lib/instagram";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

// O Instagram NÃO agenda por conta própria via API: este endpoint é o "agendador".
// Chame a cada ~5 min (Vercel Cron, GitHub Actions, crontab...).
export async function GET(req: Request) {
  if (req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const due = await db.post.findMany({
    where: { status: "SCHEDULED", scheduledAt: { lte: new Date() } },
    select: { id: true },
  });

  const results: { id: string; ok: boolean; error?: string }[] = [];
  for (const { id } of due) {
    // "Trava" o post: se duas execuções rodarem juntas, só uma consegue mudar o status.
    const claimed = await db.post.updateMany({ where: { id, status: "SCHEDULED" }, data: { status: "PUBLISHING" } });
    if (claimed.count === 0) continue;
    const post = await db.post.findUniqueOrThrow({ where: { id }, include: { media: true } });
    try {
      const igMediaId = await publishToInstagram(post);
      await db.post.update({
        where: { id },
        data: { status: "PUBLISHED", publishedAt: new Date(), igMediaId, error: null },
      });
      results.push({ id, ok: true });
    } catch (e) {
      const error = e instanceof Error ? e.message : String(e);
      await db.post.update({ where: { id }, data: { status: "FAILED", error } });
      results.push({ id, ok: false, error });
    }
  }
  return NextResponse.json({ processed: results.length, results });
}
