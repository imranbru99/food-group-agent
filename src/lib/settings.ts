import { prisma } from "@/lib/db";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function gapEnabled() {
  return (await getSetting("gapEnabled", "true")) === "true";
}

export async function publicBrand() {
  const [companyName, supportEmail, tableName] = await Promise.all([
    getSetting("companyName", "Empty Plate"),
    getSetting("supportEmail", "desk@emptyplate.test"),
    getSetting("tableName", "Clay table"),
  ]);
  return { companyName, supportEmail, tableName };
}
