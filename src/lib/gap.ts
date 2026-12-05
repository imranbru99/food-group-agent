import { CLINICIAN_LINE, EVERY_GROUP, GROUPS, type GroupName } from "@/lib/constants";

export type Marks = Record<GroupName, boolean>;

export function groupsMarkedNo(marks: Marks): GroupName[] {
  return GROUPS.filter((name) => marks[name] === false);
}

export function gapList(marks: Marks): string {
  const missing = groupsMarkedNo(marks);
  if (missing.length === 0) return EVERY_GROUP;
  return missing.join(", ");
}

export function filingText(marks: Marks): string {
  return `${gapList(marks)}\n${CLINICIAN_LINE}`;
}

export function marksFromDay(day: Marks): Marks {
  return {
    vegetable: day.vegetable,
    fruit: day.fruit,
    grain: day.grain,
    protein: day.protein,
    dairy: day.dairy,
  };
}

export function sameMarks(left: Marks, right: Marks) {
  return GROUPS.every((name) => left[name] === right[name]);
}
