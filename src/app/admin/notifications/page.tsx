import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { markAnyNotificationRead } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";
import { Flash, PageIntro, one } from "@/components/ui";
import { btnGhost, cardClass } from "@/components/styles";

export const metadata = { title: "All notices" };

export default async function AdminNoticesPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  await requirePermission("notifications.read");
  const params = await searchParams;
  const notes = await prisma.notification.findMany({ include: { user: true }, orderBy: { createdAt: "desc" }, take: 80 });
  return (
    <div>
      <PageIntro kicker="Notices" title="Filings people were told about." lede="These rows stay inside the desk. Nothing is mailed." />
      <Flash notice={one(params.notice)} />
      <div className="space-y-3">
        {notes.map((note) => (
          <article key={note.id} className={cardClass}>
            <p className="text-xs text-muted">
              {formatWhen(note.createdAt)} · {note.user.name} · {note.read ? "read" : "new"}
            </p>
            <h2 className="mt-1 font-display text-2xl">{note.title}</h2>
            <p className="mt-2 whitespace-pre-wrap text-sm">{note.body}</p>
            {note.read ? null : (
              <form action={markAnyNotificationRead} className="mt-3">
                <input type="hidden" name="id" value={note.id} />
                <button className={btnGhost} type="submit">
                  Mark read
                </button>
              </form>
            )}
          </article>
        ))}
        {notes.length === 0 ? <p className="text-sm text-muted">No notices yet.</p> : null}
      </div>
    </div>
  );
}
