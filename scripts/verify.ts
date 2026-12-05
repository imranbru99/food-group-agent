import { readFileSync } from "node:fs";
import { resolve } from "node:path";

function loadEnvFile() {
  const text = readFileSync(resolve(process.cwd(), ".env"), "utf8");
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = value;
  }
}

function assert(condition: unknown, message: string) {
  if (!condition) throw new Error(message);
}

async function main() {
  loadEnvFile();
  const { EVERY_GROUP, CLINICIAN_LINE } = await import("../src/lib/constants");
  const { gapList, filingText } = await import("../src/lib/gap");
  const { prisma } = await import("../src/lib/db");
  const { processDueJobs } = await import("../src/lib/jobs");

  const thursdayMarks = { vegetable: true, fruit: false, grain: true, protein: true, dairy: false };
  const fridayMarks = { vegetable: true, fruit: true, grain: true, protein: true, dairy: true };
  assert(gapList(thursdayMarks) === "fruit, dairy", "Thursday list should be fruit, dairy.");
  assert(gapList(fridayMarks) === EVERY_GROUP, "Friday list should say every group was marked.");
  assert(filingText(thursdayMarks).includes(CLINICIAN_LINE), "Filing must include the clinician line.");
  assert(!/vitamin|supplement|\bdose/i.test(filingText(thursdayMarks)), "Filing must stay a food log.");

  await processDueJobs();

  const nia = await prisma.user.findUnique({ where: { email: "user@emptyplate.test" }, include: { days: true } });
  if (!nia) throw new Error("Household user missing.");
  const thursday = nia.days.find((day) => day.label === "Thursday clay plate");
  const friday = nia.days.find((day) => day.label === "Friday full plate");
  if (!thursday || !friday) throw new Error("Seed days missing.");
  assert(!thursday.fruit && !thursday.dairy && thursday.vegetable && thursday.grain && thursday.protein, "Thursday marks are wrong.");
  assert(friday.vegetable && friday.fruit && friday.grain && friday.protein && friday.dairy, "Friday marks are wrong.");
  assert(thursday.status === "filed" && thursday.gapList === "fruit, dairy", "Thursday filing mismatch.");
  assert(friday.status === "filed" && friday.gapList === EVERY_GROUP, "Friday filing mismatch.");
  assert(thursday.filing.includes(CLINICIAN_LINE) && friday.filing.includes(CLINICIAN_LINE), "Clinician line missing.");

  const gap = await prisma.setting.findUnique({ where: { key: "gapEnabled" } });
  assert(gap?.value === "true", "gapEnabled should start on.");

  const staff = await prisma.role.findUnique({
    where: { name: "STAFF" },
    include: { permissions: { include: { permission: true } } },
  });
  const keys = staff?.permissions.map((row) => row.permission.key) ?? [];
  assert(!keys.includes("users.delete") && !keys.includes("roles.write"), "Staff holds a blocked permission.");

  const banned = await prisma.dayMark.findMany();
  for (const day of banned) {
    assert(!/vitamin|supplement|\bdose/i.test(`${day.filing} ${day.aside} ${day.gapList}`), "Banned wording in a day.");
  }

  console.log("Empty Plate checks passed.");
  await prisma.$disconnect();
}

main().catch(async (error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
