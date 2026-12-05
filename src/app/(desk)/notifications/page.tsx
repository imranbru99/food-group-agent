import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { markOwnNotificationRead } from "@/server/account-actions";
import { requireUser } from "@/server/session";
import { Flash, PageIntro, one } from "@/components/ui";
import { btnGhost, cardClass } from "@/components/styles";

export const metadata = { title: "Notices" };

export default async function NoticesPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const user = await requireUser();
  const params = await searchParams;
  const notes = await prisma.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
  return (
    <div>
      <PageIntro kicker="Notices" title="What the desk told you." lede="A filing notice appears when GROUP_GAP runs and you asked to be told. Empty Plate does not send email." />
      <Flash notice={one(params.notice)} />
      <div className="space-y-3">
        {notes.map((note) => (
          <article key={note.id} className={cardClass}>
            <p className="text-xs text-muted">{formatWhen(note.createdAt)} {note.read ? "· read" : "· new"}</p>
            <h2 className="mt-1 font-display text-2xl">{note.title}</h2>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">{note.body}</p>
            {note.read ? null : (
              <form action={markOwnNotificationRead} className="mt-3">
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
