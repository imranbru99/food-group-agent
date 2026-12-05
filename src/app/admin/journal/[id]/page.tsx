import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { deletePost } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";
import { BlogForm } from "@/components/blog-form";
import { Flash, one } from "@/components/ui";
import { btnDanger } from "@/components/styles";

export const metadata = { title: "Edit essay" };

export default async function EditPostPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  await requirePermission("blog.write");
  const { id } = await params;
  const query = await searchParams;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-4xl">Edit essay</h1>
      <Flash notice={one(query.notice)} error={one(query.error)} />
      <div className="mt-6">
        <BlogForm post={post} />
      </div>
      <form action={deletePost} className="mt-8 rounded-2xl border border-line p-4">
        <input type="hidden" name="id" value={post.id} />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="confirm" value="yes" /> Confirm removal of this essay
        </label>
        <button className={`${btnDanger} mt-3`} type="submit">
          Delete essay
        </button>
      </form>
    </div>
  );
}
