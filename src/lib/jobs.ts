import { writeAudit } from "@/lib/audit";
import { EVERY_GROUP, JOB_TYPE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { filingText, gapList, marksFromDay } from "@/lib/gap";
import { gapEnabled } from "@/lib/settings";

export class GapError extends Error {
  code: string;

  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

export async function fileDayGap(dayId: string, actorId: string | null) {
  if (!(await gapEnabled())) {
    throw new GapError("gap-off", "Gaps are turned off. gapEnabled is false.");
  }
  const day = await prisma.dayMark.findUnique({
    where: { id: dayId },
    include: { user: true },
  });
  if (!day) throw new GapError("missing", "Day was not found.");
  const marks = marksFromDay(day);
  const list = gapList(marks);
  const filing = filingText(marks);
  await prisma.dayMark.update({
    where: { id: day.id },
    data: { gapList: list, filing, status: "filed" },
  });
  if (day.user.notifyOnGap) {
    await prisma.notification.create({
      data: {
        userId: day.userId,
        dayMarkId: day.id,
        title: list === EVERY_GROUP ? EVERY_GROUP : "Groups marked no",
        body: filing,
      },
    });
  }
  await writeAudit(actorId, "gap.file", "DayMark", day.id, filing);
  return { summary: filing, dayId: day.id };
}

export async function enqueueGap(input: { dayId: string; createdById: string }) {
  if (!(await gapEnabled())) {
    throw new GapError("gap-off", "Gaps are turned off. gapEnabled is false.");
  }
  const day = await prisma.dayMark.findUnique({ where: { id: input.dayId } });
  if (!day) throw new GapError("missing", "Day was not found.");
  const pending = await prisma.job.findFirst({
    where: { dayMarkId: day.id, type: JOB_TYPE, status: "pending" },
  });
  if (pending) return pending;
  await prisma.dayMark.update({ where: { id: day.id }, data: { status: "queued" } });
  return prisma.job.create({
    data: {
      type: JOB_TYPE,
      payload: JSON.stringify({ dayId: day.id }),
      status: "pending",
      runAt: new Date(),
      dayMarkId: day.id,
      createdById: input.createdById,
    },
  });
}

async function runJob(type: string, payload: string, actorId: string | null) {
  if (type !== JOB_TYPE) {
    throw new Error(`No handler is registered for job type ${type}.`);
  }
  let parsed: { dayId?: string };
  try {
    parsed = JSON.parse(payload) as { dayId?: string };
  } catch {
    throw new Error("Job payload is not valid JSON.");
  }
  if (!parsed.dayId) throw new Error("GROUP_GAP payload needs dayId.");
  return fileDayGap(parsed.dayId, actorId);
}

export async function processDueJobs(now = new Date()) {
  const due = await prisma.job.findMany({
    where: { status: "pending", runAt: { lte: now } },
    orderBy: { runAt: "asc" },
    take: 25,
  });
  const summary = { processed: 0, completed: 0, failed: 0 };

  for (const job of due) {
    const locked = await prisma.job.updateMany({
      where: { id: job.id, status: "pending" },
      data: { status: "processing", attempts: { increment: 1 } },
    });
    if (locked.count === 0) continue;
    summary.processed += 1;
    try {
      const result = await runJob(job.type, job.payload, job.createdById);
      await prisma.job.update({
        where: { id: job.id },
        data: {
          status: "completed",
          result: result.summary.slice(0, 4000),
          lastError: "",
          dayMarkId: result.dayId,
        },
      });
      summary.completed += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Job failed";
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "failed", lastError: message.slice(0, 1000) },
      });
      summary.failed += 1;
    }
  }

  return summary;
}
