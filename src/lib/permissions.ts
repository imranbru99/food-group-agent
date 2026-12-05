export const PERMISSIONS = [
  {
    key: "days.read.own",
    name: "Read own days",
    description: "View the signed-in person's day marks and filings.",
  },
  {
    key: "days.write.own",
    name: "Write own days",
    description: "Mark yes or no on the five groups for the signed-in account.",
  },
  {
    key: "days.read.all",
    name: "Read every day",
    description: "View day marks and filings for every account.",
  },
  {
    key: "days.write.all",
    name: "Edit every day",
    description: "Correct a day mark on any account. Does not include deleting users.",
  },
  {
    key: "users.read",
    name: "Read users",
    description: "View the user directory.",
  },
  {
    key: "users.write",
    name: "Edit users",
    description: "Create and update user accounts. Does not include deletion or role changes for staff.",
  },
  {
    key: "users.delete",
    name: "Delete users",
    description: "Remove user accounts. Admins only. Staff cannot receive this permission.",
  },
  {
    key: "roles.write",
    name: "Edit roles",
    description: "Change which permissions a role holds. Admins only. Staff cannot receive this permission.",
  },
  {
    key: "jobs.read",
    name: "Read jobs",
    description: "View the GROUP_GAP queue.",
  },
  {
    key: "jobs.process",
    name: "Process jobs",
    description: "Run due jobs and queue GROUP_GAP work.",
  },
  {
    key: "settings.write",
    name: "Edit settings",
    description: "Change the table name and the gapEnabled flag.",
  },
  {
    key: "blog.write",
    name: "Edit journal",
    description: "Publish and edit essays on the public journal.",
  },
  {
    key: "content.write",
    name: "Edit site content",
    description: "Edit pricing plans, testimonials, and the media register.",
  },
  {
    key: "notifications.read",
    name: "Read all notices",
    description: "View notices across accounts.",
  },
  {
    key: "audit.read",
    name: "Read audit log",
    description: "View the audit trail.",
  },
  {
    key: "export.days",
    name: "Export every day",
    description: "Download every day mark as CSV.",
  },
  {
    key: "messages.read",
    name: "Read contact messages",
    description: "View messages sent from the public contact form.",
  },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export const STAFF_EXCLUDED: PermissionKey[] = ["users.delete", "roles.write"];

export const USER_PERMISSIONS: PermissionKey[] = ["days.read.own", "days.write.own"];

export function can(user: { role: string; permissions: string[] }, permission: string) {
  return user.role === "ADMIN" || user.permissions.includes(permission);
}

export function isDeskRole(role: string) {
  return role === "ADMIN" || role === "STAFF";
}
