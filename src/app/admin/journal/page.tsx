import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";
import { requirePermission } from "@/server/session";
import { DataTable, Flash, PageIntro, one } from "@/components/ui";
import { btnPrimary } from "@/components/styles";

export const metadata = { title: "Journal admin" };

export default async function AdminJournalPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  await requirePermission("blog.write");
  const params = await searchParams;
  const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" } });
  return (
    <div>
      <PageIntro kicker="Journal" title="Essays on the public site." lede="Published essays appear on the journal. Drafts stay here until you mark them published." />
      <Flash notice={one(params.notice)} />
      <Link className={btnPrimary} href="/admin/journal/new">
        New essay
      </Link>
      <div className="mt-6">
        <DataTable headers={["Title", "Slug", "Published", "Date"]}>
          {posts.map((post) => (
            <tr key={post.id}>
              <td className="px-3 py-3">
                <Link className="font-semibold text-terra" href={`/admin/journal/${post.id}`}>
                  {post.title}
                </Link>
              </td>
              <td className="px-3 py-3">{post.slug}</td>
              <td className="px-3 py-3">{post.published ? "yes" : "no"}</td>
              <td className="px-3 py-3">{formatDay(post.publishedAt)}</td>
            </tr>
          ))}
        </DataTable>
      </div>
    </div>
  );
}
