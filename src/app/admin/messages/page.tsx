import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";
import { PageIntro } from "@/components/ui";
import { cardClass } from "@/components/styles";

export const metadata = { title: "Messages" };

export default async function MessagesPage() {
  await requirePermission("messages.read");
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div>
      <PageIntro kicker="Messages" title="Notes left on the public form." lede="Empty Plate stores the message. It does not send email and it does not reply on its own." />
      <div className="space-y-3">
        {messages.map((message) => (
          <article key={message.id} className={cardClass}>
            <p className="text-xs text-muted">{formatWhen(message.createdAt)}</p>
            <h2 className="mt-1 font-display text-2xl">{message.subject}</h2>
            <p className="text-sm text-muted">
              {message.name} · {message.email}
            </p>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed">{message.message}</p>
          </article>
        ))}
        {messages.length === 0 ? <p className="text-sm text-muted">No messages yet.</p> : null}
      </div>
    </div>
  );
}
