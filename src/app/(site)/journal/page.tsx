import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";
import { PageIntro } from "@/components/ui";
import { cardClass } from "@/components/styles";

export const metadata = { title: "Journal" };

export default async function JournalPage() {
  const posts = await prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
  });
  return (
    <div>
      <PageIntro
        kicker="Journal"
        title="Notes from the clay table."
        lede="Essays about marking a day, reading an empty segment, and taking the filing into a conversation. They are not day logs."
      />
      <div className="grid gap-4">
        {posts.map((post) => (
          <article key={post.id} className={cardClass}>
            <p className="text-xs uppercase tracking-[0.16em] text-muted">{formatDay(post.publishedAt)} · {post.authorName}</p>
            <h2 className="mt-2 font-display text-3xl">
              <Link href={`/journal/${post.slug}`}>{post.title}</Link>
            </h2>
            <p className="mt-3 max-w-3xl leading-relaxed text-muted">{post.excerpt}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
