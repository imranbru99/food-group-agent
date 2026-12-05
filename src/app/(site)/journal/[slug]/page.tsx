import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";
import { Prose } from "@/components/ui";
import { can, getSessionUser } from "@/server/session";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post) return { title: "Essay" };
  return { title: post.title, description: post.excerpt };
}

export default async function JournalEntryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post) notFound();
  if (!post.published) {
    const user = await getSessionUser();
    if (!user || !can(user, "blog.write")) notFound();
  }
  return (
    <article className="mx-auto max-w-3xl">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-terra">Journal</p>
      <h1 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">{post.title}</h1>
      <p className="mt-3 text-sm text-muted">
        {formatDay(post.publishedAt)} · {post.authorName}
        {post.published ? "" : " · Unpublished preview"}
      </p>
      <p className="mt-6 text-lg leading-relaxed text-muted">{post.excerpt}</p>
      <div className="mt-8">
        <Prose text={post.content} />
      </div>
    </article>
  );
}
