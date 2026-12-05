import { prisma } from "@/lib/db";
import { deleteMedia, saveMedia } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";
import { Field, Flash, TextArea, one } from "@/components/ui";
import { btnDanger, btnPrimary, cardClass } from "@/components/styles";

export const metadata = { title: "Media" };

export default async function MediaPage({ searchParams }: { searchParams: Promise<{ notice?: string; error?: string }> }) {
  await requirePermission("content.write");
  const params = await searchParams;
  const assets = await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-4xl">Media register</h1>
        <p className="mt-3 max-w-2xl text-muted">
          Name a drawing that already lives on the site. This desk does not accept uploads. Paths start with a single slash, such as /plate.svg.
        </p>
      </div>
      <Flash notice={one(params.notice)} error={one(params.error)} />
      {assets.map((asset) => (
        <form key={asset.id} action={saveMedia} className={`${cardClass} grid gap-3`}>
          <input type="hidden" name="id" value={asset.id} />
          <Field label="Name" name="name" defaultValue={asset.name} />
          <Field label="Path" name="path" defaultValue={asset.path} />
          <Field label="Mime" name="mime" defaultValue={asset.mime} />
          <TextArea label="Note" name="note" defaultValue={asset.note} rows={2} />
          <a className="text-sm font-semibold text-terra" href={asset.path}>
            Open {asset.path}
          </a>
          <button className={btnPrimary} type="submit">
            Save row
          </button>
        </form>
      ))}
      {assets.map((asset) => (
        <form key={`${asset.id}-delete`} action={deleteMedia}>
          <input type="hidden" name="id" value={asset.id} />
          <button className={btnDanger} type="submit">
            Remove {asset.name}
          </button>
        </form>
      ))}
      <form action={saveMedia} className={`${cardClass} grid gap-3`}>
        <h2 className="font-semibold">New row</h2>
        <Field label="Name" name="name" />
        <Field label="Path" name="path" />
        <Field label="Mime" name="mime" defaultValue="image/svg+xml" />
        <TextArea label="Note" name="note" rows={2} />
        <button className={btnPrimary} type="submit">
          Add row
        </button>
      </form>
    </div>
  );
}
