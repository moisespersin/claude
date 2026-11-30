import { db } from "@/lib/db";
import { FeedPreview } from "@/components/FeedPreview";
import { NewPostForm } from "@/components/NewPostForm";
import { Planner } from "@/components/Planner";

export const dynamic = "force-dynamic";

export default async function Home() {
  const posts = await db.post.findMany({ include: { media: { orderBy: { position: "asc" } } } });
  return (
    <main className="mx-auto max-w-6xl space-y-8 p-4 sm:p-8">
      <h1 className="text-2xl font-bold">Gerenciador de conteúdo</h1>
      <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr_1fr]">
        <FeedPreview posts={posts} />
        <Planner posts={posts} />
        <NewPostForm />
      </div>
    </main>
  );
}
