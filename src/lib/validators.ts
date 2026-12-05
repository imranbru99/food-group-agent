import { GROUPS, type GroupName } from "@/lib/constants";
import type { Marks } from "@/lib/gap";

export function textValue(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

export function parseBounded(value: string, min: number, max: number) {
  return value.length >= min && value.length <= max ? value : null;
}

export function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? null : "Enter a valid email.";
}

export function validatePassword(password: string) {
  if (password.length < 8 || password.length > 80) return "Use 8 to 80 characters.";
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return "Include a letter and a number.";
  return null;
}

export function validatePersonName(name: string) {
  return parseBounded(name, 2, 80) ? null : "Enter a name between 2 and 80 characters.";
}

export function checkedYes(formData: FormData, name: string) {
  return formData.getAll(name).includes("yes");
}

export function readMarks(formData: FormData): Marks | null {
  const marks = {} as Marks;
  for (const name of GROUPS) {
    const value = textValue(formData.get(name));
    if (value !== "yes" && value !== "no") return null;
    marks[name as GroupName] = value === "yes";
  }
  return marks;
}

export function safeNext(value: string) {
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/login")) return "/desk";
  return value;
}

export function landingPath(role: string, nextPath: string) {
  if (role === "USER" && nextPath.startsWith("/admin")) return "/desk";
  if (role === "ADMIN" || role === "STAFF") {
    if (nextPath === "/desk") return "/admin";
    return nextPath;
  }
  return nextPath.startsWith("/admin") ? "/desk" : nextPath;
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
