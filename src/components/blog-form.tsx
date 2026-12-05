import { savePost } from "@/server/admin-actions";
import { CheckField, Field, TextArea } from "@/components/ui";
import { btnPrimary } from "@/components/styles";

export function BlogForm({
  post,
}: {
  post?: {
    id: string;
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    authorName: string;
    published: boolean;
  };
}) {
  return (
    <form action={savePost} className="grid gap-4">
      {post ? <input type="hidden" name="id" value={post.id} /> : null}
      <Field label="Title" name="title" defaultValue={post?.title} required />
      <Field label="Slug" name="slug" defaultValue={post?.slug} hint="Letters, numbers, and hyphens. Leave blank on a new essay to build it from the title." />
      <Field label="Author" name="authorName" defaultValue={post?.authorName ?? "Empty Plate desk"} required />
      <TextArea label="Excerpt" name="excerpt" defaultValue={post?.excerpt} rows={3} required />
      <TextArea label="Essay" name="content" defaultValue={post?.content} rows={14} required />
      <CheckField label="Published" name="published" defaultChecked={post ? post.published : false} hint="Unpublished essays stay off the public journal." />
      <button className={btnPrimary} type="submit">
        Save essay
      </button>
    </form>
  );
}
