"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { processDueJobs } from "@/lib/jobs";
import { can, requirePermission, requireUser } from "@/server/session";
import {
  checkedYes,
  parseBounded,
  slugify,
  textValue,
  validateEmail,
  validatePassword,
  validatePersonName,
} from "@/lib/validators";

function fail(path: string, code: string): never {
  const join = path.includes("?") ? "&" : "?";
  redirect(`${path}${join}error=${code}`);
}

export async function saveUser(formData: FormData) {
  const actor = await requirePermission("users.write");
  const id = textValue(formData.get("id"));
  const base = id ? `/admin/users/${id}` : "/admin/users/new";
  const name = textValue(formData.get("name"));
  const email = textValue(formData.get("email")).toLowerCase();
  const password = String(formData.get("password") || "");
  const phone = textValue(formData.get("phone"));
  const address = textValue(formData.get("address"));
  const tableNote = textValue(formData.get("tableNote"));
  const notifyOnGap = checkedYes(formData, "notifyOnGap");
  const active = checkedYes(formData, "active");
  const roleId = textValue(formData.get("roleId"));
  if (validatePersonName(name)) fail(base, "name");
  if (validateEmail(email)) fail(base, "email");
  if (phone.length > 40 || address.length > 200 || tableNote.length > 500) fail(base, "fields");

  const existing = id ? await prisma.user.findUnique({ where: { id }, include: { role: true } }) : null;
  if (id && !existing) fail("/admin/users", "user-missing");

  let role = existing
    ? existing.role
    : await prisma.role.findUnique({ where: { name: "USER" } });
  if (actor.role === "ADMIN") {
    const picked = await prisma.role.findUnique({ where: { id: roleId } });
    if (!picked) fail(base, "role-missing");
    role = picked;
  } else if (roleId && existing && roleId !== existing.roleId) {
    fail(base, "staff-role");
  } else if (roleId && !existing) {
    const picked = await prisma.role.findUnique({ where: { id: roleId } });
    if (picked && picked.name !== "USER") fail(base, "staff-role");
  }
  if (!role) fail(base, "role-missing");

  if (existing?.role.name === "ADMIN" && (!active || role.name !== "ADMIN")) {
    const otherAdmins = await prisma.user.count({
      where: { active: true, role: { name: "ADMIN" }, NOT: { id: existing.id } },
    });
    if (otherAdmins === 0) fail(base, "user-last-admin");
  }

  const clash = await prisma.user.findFirst({ where: { email, NOT: id ? { id } : undefined } });
  if (clash) fail(base, "taken");
  if (!existing && validatePassword(password)) fail(base, "password");
  if (existing && password && validatePassword(password)) fail(base, "password");

  const data = {
    name,
    email,
    phone,
    address,
    tableNote,
    notifyOnGap,
    active,
    roleId: role.id,
    ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {}),
  };

  if (existing) {
    await prisma.user.update({ where: { id: existing.id }, data });
    await writeAudit(actor.id, "users.update", "User", existing.id, `Updated ${email}.`);
    redirect(`/admin/users/${existing.id}?notice=user-saved`);
  }
  const created = await prisma.user.create({
    data: { ...data, passwordHash: await bcrypt.hash(password, 10) },
  });
  await writeAudit(actor.id, "users.create", "User", created.id, `Created ${email} as ${role.name}.`);
  redirect(`/admin/users/${created.id}?notice=user-saved`);
}

export async function deleteUser(formData: FormData) {
  const actor = await requireUser();
  if (actor.role !== "ADMIN" || !can(actor, "users.delete")) redirect("/forbidden");
  const id = textValue(formData.get("id"));
  if (formData.get("confirm") !== "yes") fail(`/admin/users/${id}`, "confirm");
  if (id === actor.id) fail(`/admin/users/${id}`, "user-self");
  const existing = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!existing) fail("/admin/users", "user-missing");
  if (existing.role.name === "ADMIN") {
    const otherAdmins = await prisma.user.count({
      where: { active: true, role: { name: "ADMIN" }, NOT: { id } },
    });
    if (otherAdmins === 0) fail(`/admin/users/${id}`, "user-last-admin");
  }
  await writeAudit(actor.id, "users.delete", "User", id, `Deleted ${existing.email}.`);
  await prisma.user.delete({ where: { id } });
  redirect("/admin/users?notice=deleted");
}

export async function saveRole(formData: FormData) {
  const actor = await requireUser();
  if (actor.role !== "ADMIN" || !can(actor, "roles.write")) redirect("/forbidden");
  const id = textValue(formData.get("id"));
  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) fail("/admin/roles", "role-missing");
  const description = textValue(formData.get("description"));
  if (!parseBounded(description, 8, 400)) fail(`/admin/roles/${id}`, "note");
  const selected = formData.getAll("permission").filter((value): value is string => typeof value === "string");
  const known = await prisma.permission.findMany({ where: { id: { in: selected } } });
  if (role.name !== "ADMIN" && known.some((permission) => permission.key === "users.delete" || permission.key === "roles.write")) {
    fail(`/admin/roles/${id}`, "staff-guard");
  }
  await prisma.$transaction([
    prisma.role.update({ where: { id }, data: { description } }),
    prisma.rolePermission.deleteMany({ where: { roleId: id } }),
    ...(known.length
      ? [prisma.rolePermission.createMany({ data: known.map((permission) => ({ roleId: id, permissionId: permission.id })) })]
      : []),
  ]);
  await writeAudit(actor.id, "roles.update", "Role", id, `Updated ${role.name} permissions (${known.length}).`);
  redirect(`/admin/roles/${id}?notice=role-saved`);
}

export async function saveSettings(formData: FormData) {
  const actor = await requirePermission("settings.write");
  const companyName = textValue(formData.get("companyName"));
  const supportEmail = textValue(formData.get("supportEmail")).toLowerCase();
  const tableName = textValue(formData.get("tableName"));
  const gapFlag = checkedYes(formData, "gapEnabled") ? "true" : "false";
  if (!parseBounded(companyName, 2, 60)) fail("/admin/settings", "setting");
  if (validateEmail(supportEmail)) fail("/admin/settings", "email");
  if (!parseBounded(tableName, 2, 80)) fail("/admin/settings", "setting");
  const entries = [
    ["companyName", companyName],
    ["supportEmail", supportEmail],
    ["tableName", tableName],
    ["gapEnabled", gapFlag],
  ] as const;
  for (const [key, value] of entries) {
    await prisma.setting.upsert({ where: { key }, update: { value }, create: { key, value } });
  }
  await writeAudit(actor.id, "settings.update", "Setting", null, `gapEnabled=${gapFlag}; table=${tableName}.`);
  redirect("/admin/settings?notice=settings-saved");
}

export async function runJobsAction() {
  const actor = await requirePermission("jobs.process");
  const summary = await processDueJobs();
  await writeAudit(
    actor.id,
    "jobs.run",
    "Job",
    null,
    `Processed ${summary.processed}: ${summary.completed} completed, ${summary.failed} failed.`,
  );
  redirect(`/admin/jobs?notice=jobs-ran&processed=${summary.processed}&completed=${summary.completed}&failed=${summary.failed}`);
}

export async function markAnyNotificationRead(formData: FormData) {
  const actor = await requirePermission("notifications.read");
  const id = textValue(formData.get("id"));
  await prisma.notification.updateMany({ where: { id }, data: { read: true } });
  await writeAudit(actor.id, "notice.read", "Notification", id, "Marked a notice read.");
  redirect("/admin/notifications?notice=notifications-read");
}

export async function savePost(formData: FormData) {
  const actor = await requirePermission("blog.write");
  const id = textValue(formData.get("id"));
  const base = id ? `/admin/journal/${id}` : "/admin/journal/new";
  const title = textValue(formData.get("title"));
  const excerpt = textValue(formData.get("excerpt"));
  const content = textValue(formData.get("content"));
  const authorName = textValue(formData.get("authorName"));
  const slugInput = textValue(formData.get("slug")) || slugify(title);
  const slug = slugify(slugInput);
  const published = checkedYes(formData, "published");
  if (!parseBounded(title, 4, 140)) fail(base, "title");
  if (!parseBounded(excerpt, 12, 280)) fail(base, "fields");
  if (!parseBounded(content, 40, 20000)) fail(base, "fields");
  if (!parseBounded(authorName, 2, 80)) fail(base, "name");
  if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) fail(base, "slug");
  const clash = await prisma.blogPost.findFirst({ where: { slug, NOT: id ? { id } : undefined } });
  if (clash) fail(base, "taken");
  const data = { title, excerpt, content, authorName, slug, published };
  if (id) {
    const existing = await prisma.blogPost.findUnique({ where: { id } });
    if (!existing) fail("/admin/journal", "post-missing");
    await prisma.blogPost.update({ where: { id }, data });
    await writeAudit(actor.id, "journal.update", "BlogPost", id, title);
    redirect(`/admin/journal/${id}?notice=post-saved`);
  }
  const created = await prisma.blogPost.create({ data });
  await writeAudit(actor.id, "journal.create", "BlogPost", created.id, title);
  redirect(`/admin/journal/${created.id}?notice=post-saved`);
}

export async function deletePost(formData: FormData) {
  const actor = await requirePermission("blog.write");
  const id = textValue(formData.get("id"));
  if (formData.get("confirm") !== "yes") fail(`/admin/journal/${id}`, "confirm");
  const existing = await prisma.blogPost.findUnique({ where: { id } });
  if (!existing) fail("/admin/journal", "post-missing");
  await writeAudit(actor.id, "journal.delete", "BlogPost", id, existing.title);
  await prisma.blogPost.delete({ where: { id } });
  redirect("/admin/journal?notice=deleted");
}

export async function saveTestimonial(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  const name = textValue(formData.get("name"));
  const role = textValue(formData.get("role"));
  const quote = textValue(formData.get("quote"));
  const published = checkedYes(formData, "published");
  const sortOrder = Number(textValue(formData.get("sortOrder")) || "0");
  if (validatePersonName(name)) fail("/admin/content", "name");
  if (!parseBounded(role, 2, 80) || !parseBounded(quote, 12, 400)) fail("/admin/content", "fields");
  if (!Number.isFinite(sortOrder)) fail("/admin/content", "fields");
  const data = { name, role, quote, published, sortOrder };
  if (id) {
    await prisma.testimonial.update({ where: { id }, data });
  } else {
    await prisma.testimonial.create({ data });
  }
  await writeAudit(actor.id, "content.testimonial", "Testimonial", id || null, name);
  redirect("/admin/content?notice=content-saved");
}

export async function deleteTestimonial(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  await prisma.testimonial.delete({ where: { id } });
  await writeAudit(actor.id, "content.testimonial.delete", "Testimonial", id, "Removed a testimonial.");
  redirect("/admin/content?notice=deleted");
}

export async function savePlan(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  const name = textValue(formData.get("name"));
  const price = textValue(formData.get("price"));
  const period = textValue(formData.get("period"));
  const description = textValue(formData.get("description"));
  const features = textValue(formData.get("features"));
  const highlighted = checkedYes(formData, "highlighted");
  const sortOrder = Number(textValue(formData.get("sortOrder")) || "0");
  if (!parseBounded(name, 2, 40) || !parseBounded(price, 1, 20) || !parseBounded(period, 2, 20)) fail("/admin/content", "fields");
  if (!parseBounded(description, 8, 280) || !parseBounded(features, 8, 800)) fail("/admin/content", "fields");
  const data = { name, price, period, description, features, highlighted, sortOrder };
  if (id) await prisma.pricingPlan.update({ where: { id }, data });
  else await prisma.pricingPlan.create({ data });
  await writeAudit(actor.id, "content.plan", "PricingPlan", id || null, name);
  redirect("/admin/content?notice=content-saved");
}

export async function deletePlan(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  await prisma.pricingPlan.delete({ where: { id } });
  await writeAudit(actor.id, "content.plan.delete", "PricingPlan", id, "Removed a plan.");
  redirect("/admin/content?notice=deleted");
}

export async function saveMedia(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  const name = textValue(formData.get("name"));
  const path = textValue(formData.get("path"));
  const mime = textValue(formData.get("mime")) || "image/svg+xml";
  const note = textValue(formData.get("note"));
  if (!parseBounded(name, 2, 80)) fail("/admin/media", "name");
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("..")) fail("/admin/media", "path");
  if (note.length > 400) fail("/admin/media", "fields");
  const data = { name, path, mime, note };
  if (id) await prisma.mediaAsset.update({ where: { id }, data });
  else await prisma.mediaAsset.create({ data });
  await writeAudit(actor.id, "media.save", "MediaAsset", id || null, name);
  redirect("/admin/media?notice=media-saved");
}

export async function deleteMedia(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  await prisma.mediaAsset.delete({ where: { id } });
  await writeAudit(actor.id, "media.delete", "MediaAsset", id, "Removed a media row.");
  redirect("/admin/media?notice=deleted");
}
