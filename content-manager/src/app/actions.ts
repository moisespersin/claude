"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";

const schema = z.object({
  title: z.string().max(120).default(""),
  caption: z.string().max(2200).default(""),
  type: z.enum(["FEED", "CAROUSEL", "REEL", "STORY"]),
  status: z.enum(["IDEA", "DRAFT", "SCHEDULED"]),
  scheduledAt: z.string().optional(),
  mediaUrls: z.string().default(""),
});

const VIDEO_EXT = /\.(mp4|mov|m4v)(\?|$)/i;

export async function createPost(formData: FormData) {
  const d = schema.parse(Object.fromEntries(formData));
  const urls = d.mediaUrls.split("\n").map((s) => s.trim()).filter(Boolean);
  const scheduledAt = d.scheduledAt ? new Date(`${d.scheduledAt}:00${process.env.APP_UTC_OFFSET ?? "-03:00"}`) : null;

  if (d.status === "SCHEDULED") {
    if (!scheduledAt || scheduledAt <= new Date()) throw new Error("Escolha uma data futura para agendar");
    if (urls.length === 0) throw new Error("Agendar exige ao menos uma mídia (URL pública)");
  }

  await db.post.create({
    data: {
      title: d.title,
      caption: d.caption,
      type: d.type,
      status: d.status,
      scheduledAt,
      media: {
        create: urls.map((url, position) => ({ url, position, kind: VIDEO_EXT.test(url) ? "VIDEO" : "IMAGE" })),
      },
    },
  });
  revalidatePath("/");
}

export async function deletePost(id: string) {
  await db.post.delete({ where: { id } });
  revalidatePath("/");
}

export async function retryPost(id: string) {
  await db.post.update({ where: { id }, data: { status: "SCHEDULED", scheduledAt: new Date(), error: null } });
  revalidatePath("/");
}
