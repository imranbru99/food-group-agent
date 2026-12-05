"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";
import { checkedYes, parseBounded, textValue, validatePassword, validatePersonName } from "@/lib/validators";

export async function saveProfile(formData: FormData) {
  const actor = await requireUser();
  const name = textValue(formData.get("name"));
  const phone = textValue(formData.get("phone"));
  const address = textValue(formData.get("address"));
  const tableNote = textValue(formData.get("tableNote"));
  const notifyOnGap = checkedYes(formData, "notifyOnGap");
  if (validatePersonName(name)) redirect("/profile?error=name");
  if (phone.length > 40) redirect("/profile?error=fields");
  if (address.length > 200) redirect("/profile?error=fields");
  if (tableNote.length > 500) redirect("/profile?error=fields");
  await prisma.user.update({
    where: { id: actor.id },
    data: { name, phone, address, tableNote, notifyOnGap },
  });
  await writeAudit(actor.id, "profile.update", "User", actor.id, `Updated profile for ${actor.email}.`);
  redirect("/profile?notice=profile-saved");
}

export async function changePassword(formData: FormData) {
  const actor = await requireUser();
  const current = String(formData.get("current") || "");
  const password = String(formData.get("password") || "");
  const confirm = String(formData.get("confirm") || "");
  const user = await prisma.user.findUnique({ where: { id: actor.id } });
  if (!user) redirect("/login");
  const matches = await bcrypt.compare(current, user.passwordHash);
  if (!matches) redirect("/account?error=credentials");
  if (validatePassword(password)) redirect("/account?error=password");
  if (password !== confirm) redirect("/account?error=password-match");
  await prisma.user.update({
    where: { id: actor.id },
    data: { passwordHash: await bcrypt.hash(password, 10) },
  });
  await writeAudit(actor.id, "account.password", "User", actor.id, "Updated password.");
  redirect("/account?notice=password-saved");
}

export async function markOwnNotificationRead(formData: FormData) {
  const actor = await requireUser();
  const id = textValue(formData.get("id"));
  if (!parseBounded(id, 4, 40)) redirect("/notifications?error=fields");
  await prisma.notification.updateMany({ where: { id, userId: actor.id }, data: { read: true } });
  redirect("/notifications?notice=notifications-read");
}
