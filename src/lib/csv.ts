export function csvEscape(value: string | number | boolean | null | undefined) {
  let text = value == null ? "" : String(value);
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  if (/[",\r\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

export function csvRow(values: Array<string | number | boolean | null | undefined>) {
  return values.map(csvEscape).join(",");
}
