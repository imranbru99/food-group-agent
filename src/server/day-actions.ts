"use server";

import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { dayRange, parseDay } from "@/lib/format";
import { gapList, marksFromDay, sameMarks } from "@/lib/gap";
import { GapError, enqueueGap } from "@/lib/jobs";
import { can, requireUser } from "@/server/session";
import { parseBounded, readMarks, textValue } from "@/lib/validators";

function fail(path: string, code: string): never {
  const join = path.includes("?") ? "&" : "?";
  redirect(`${path}${join}error=${code}`);
}

async function loadOwnedDay(id: string, actor: { id: string; role: string; permissions: string[] }) {
  const day = await prisma.dayMark.findUnique({ where: { id } });
  if (!day) return null;
  if (day.userId !== actor.id && !can(actor, "days.write.all") && !can(actor, "days.read.all")) return null;
  return day;
}

export async function saveDay(formData: FormData) {
  const actor = await requireUser();
  const id = textValue(formData.get("id"));
  const base = id ? `/days/${id}/edit` : "/days/new";
  const label = textValue(formData.get("label"));
  const aside = textValue(formData.get("aside"));
  const markedOn = parseDay(textValue(formData.get("markedOn")));
  const marks = readMarks(formData);
  if (!parseBounded(label, 2, 80)) fail(base, "day-label");
  if (!markedOn) fail(base, "day-date");
  if (aside.length > 2000) fail(base, "day-aside");
  if (!marks) fail(base, "day-marks");

  let ownerId = actor.id;
  if (id) {
    const existing = await prisma.dayMark.findUnique({ where: { id } });
    if (!existing) fail("/days", "day-missing");
    const allowed = existing.userId === actor.id ? can(actor, "days.write.own") || actor.role === "ADMIN" : can(actor, "days.write.all");
    if (!allowed) redirect("/forbidden");
    ownerId = existing.userId;
    const clash = await prisma.dayMark.findFirst({
      where: { userId: ownerId, markedOn: dayRange(markedOn), NOT: { id } },
    });
    if (clash) fail(base, "day-taken");
    const status = sameMarks(marksFromDay(existing), marks) ? existing.status : "open";
    await prisma.dayMark.update({
      where: { id },
      data: { label, aside, markedOn, ...marks, status },
    });
    await writeAudit(actor.id, "day.update", "DayMark", id, `${label} saved.`);
    redirect(`/days/${id}?notice=day-saved`);
  }

  if (!can(actor, "days.write.own") && !can(actor, "days.write.all")) redirect("/forbidden");
  const requestedOwner = textValue(formData.get("userId"));
  if (requestedOwner && can(actor, "days.write.all")) {
    const owner = await prisma.user.findUnique({ where: { id: requestedOwner } });
    if (!owner) fail(base, "user-missing");
    ownerId = owner.id;
  }
  const clash = await prisma.dayMark.findFirst({
    where: { userId: ownerId, markedOn: dayRange(markedOn) },
  });
  if (clash) fail(base, "day-taken");

  try {
    const created = await prisma.dayMark.create({
      data: { userId: ownerId, label, aside, markedOn, ...marks, status: "open" },
    });
    await writeAudit(actor.id, "day.create", "DayMark", created.id, `${label} opened.`);
    redirect(can(actor, "days.write.all") && ownerId !== actor.id ? `/admin/days/${created.id}?notice=day-saved` : `/days/${created.id}?notice=day-saved`);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      fail(base, "day-taken");
    }
    throw error;
  }
}

export async function queueGap(formData: FormData) {
  const actor = await requireUser();
  const id = textValue(formData.get("id"));
  const day = await prisma.dayMark.findUnique({ where: { id } });
  if (!day) fail("/days", "day-missing");
  const allowed = day.userId === actor.id || can(actor, "days.write.all") || can(actor, "jobs.process");
  if (!allowed) redirect("/forbidden");
  const requested = textValue(formData.get("returnTo"));
  const returnTo = requested.startsWith("/") && !requested.startsWith("//") ? requested : `/days/${id}`;
  try {
    await enqueueGap({ dayId: day.id, createdById: actor.id });
  } catch (error) {
    if (error instanceof GapError && error.code === "gap-off") {
      fail(returnTo, "gap-off");
    }
    throw error;
  }
  await writeAudit(actor.id, "gap.queue", "DayMark", day.id, `Queued GROUP_GAP. Current list would be: ${gapList(marksFromDay(day))}`);
  redirect(`${returnTo}${returnTo.includes("?") ? "&" : "?"}notice=gap-queued`);
}

export async function deleteDay(formData: FormData) {
  const actor = await requireUser();
  const id = textValue(formData.get("id"));
  const day = await loadOwnedDay(id, actor);
  if (!day) fail("/days", "day-missing");
  const allowed = day.userId === actor.id || can(actor, "days.write.all");
  if (!allowed) redirect("/forbidden");
  if (formData.get("confirm") !== "yes") fail(`/days/${id}`, "confirm");
  await writeAudit(actor.id, "day.delete", "DayMark", id, `Deleted ${day.label}.`);
  await prisma.dayMark.delete({ where: { id } });
  redirect(actor.role === "USER" ? "/days?notice=deleted" : "/admin/days?notice=deleted");
}
