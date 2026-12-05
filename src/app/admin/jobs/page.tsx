import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { gapEnabled } from "@/lib/settings";
import { runJobsAction } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";
import { DataTable, Flash, PageIntro, one } from "@/components/ui";
import { btnPrimary, cardClass } from "@/components/styles";

export const metadata = { title: "Jobs" };

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; processed?: string; completed?: string; failed?: string }>;
}) {
  await requirePermission("jobs.read");
  const params = await searchParams;
  const [jobs, gapOn] = await Promise.all([
    prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 40, include: { dayMark: true } }),
    gapEnabled(),
  ]);
  const processed = one(params.processed);
  return (
    <div>
      <PageIntro
        kicker="GROUP_GAP"
        title="Run the queue."
        lede={`gapEnabled is ${gapOn ? "on" : "off"}. The button below runs the same processor as npm run jobs. A completed result lists groups marked no, or says every group was marked, and always includes the clinician line.`}
      />
      <Flash notice={one(params.notice)} />
      {processed ? (
        <p className={`${cardClass} mb-4 text-sm`}>
          Last run processed {processed}, completed {one(params.completed) ?? "0"}, failed {one(params.failed) ?? "0"}.
        </p>
      ) : null}
      <form action={runJobsAction}>
        <button className={btnPrimary} type="submit">
          Run due jobs
        </button>
      </form>
      <div className="mt-6">
        <DataTable headers={["When", "Type", "Status", "Day", "Result"]}>
          {jobs.map((job) => (
            <tr key={job.id}>
              <td className="px-3 py-3">{formatWhen(job.createdAt)}</td>
              <td className="px-3 py-3">{job.type}</td>
              <td className="px-3 py-3">{job.status}</td>
              <td className="px-3 py-3">{job.dayMark?.label ?? "—"}</td>
              <td className="px-3 py-3 whitespace-pre-wrap">{job.result || job.lastError || "—"}</td>
            </tr>
          ))}
        </DataTable>
      </div>
    </div>
  );
}
