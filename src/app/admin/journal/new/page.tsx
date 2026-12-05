import { BlogForm } from "@/components/blog-form";
import { Flash, PageIntro, one } from "@/components/ui";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New essay" };

export default async function NewPostPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requirePermission("blog.write");
  const params = await searchParams;
  return (
    <div className="max-w-3xl">
      <PageIntro kicker="Journal" title="Write an essay." lede="Separate paragraphs with a blank line. Start a line with ## to make a subheading. Keep the essay about the plate, not about a test." />
      <Flash error={one(params.error)} />
      <BlogForm />
    </div>
  );
}
