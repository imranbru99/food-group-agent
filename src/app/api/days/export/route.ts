import { CLINICIAN_LINE } from "@/lib/constants";
import { csvRow } from "@/lib/csv";
import { prisma } from "@/lib/db";
import { dayInput, yesNo } from "@/lib/format";
import { can, requireUser } from "@/server/session";

export async function GET() {
  const user = await requireUser();
  const all = can(user, "export.days");
  const days = await prisma.dayMark.findMany({
    where: all ? {} : { userId: user.id },
    include: { user: true },
    orderBy: { markedOn: "desc" },
  });
  const header = [
    "marked_on",
    "label",
    "person",
    "email",
    "vegetable",
    "fruit",
    "grain",
    "protein",
    "dairy",
    "groups_marked_no",
    "filing",
    "clinician_line",
    "status",
  ];
  const lines = [
    csvRow(header),
    ...days.map((day) =>
      csvRow([
        dayInput(day.markedOn),
        day.label,
        day.user.name,
        day.user.email,
        yesNo(day.vegetable),
        yesNo(day.fruit),
        yesNo(day.grain),
        yesNo(day.protein),
        yesNo(day.dairy),
        day.gapList,
        day.filing,
        CLINICIAN_LINE,
        day.status,
      ]),
    ),
  ];
  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=\"empty-plate-days.csv\"",
    },
  });
}
