export const APP_ROLES = ["ADMIN", "STAFF", "USER"] as const;

export const GROUPS = ["vegetable", "fruit", "grain", "protein", "dairy"] as const;

export type GroupName = (typeof GROUPS)[number];

export const GROUP_LABELS: Record<GroupName, string> = {
  vegetable: "Vegetable",
  fruit: "Fruit",
  grain: "Grain",
  protein: "Protein",
  dairy: "Dairy",
};

export const JOB_TYPE = "GROUP_GAP";

export const EVERY_GROUP = "Every group was marked.";

export const CLINICIAN_LINE =
  "This is a food log, not a deficiency test. Discuss it with a clinician.";

export const STAFF_BLOCKED = ["users.delete", "roles.write"] as const;

export const SESSION_COOKIE = "emptyplate_session";
