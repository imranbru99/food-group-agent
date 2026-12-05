import { ERRORS, NOTICES, flashMessage } from "@/lib/flash";
import { labelClass, inputClass } from "@/components/styles";

export function PageIntro({ kicker, title, lede }: { kicker: string; title: string; lede: string }) {
  return (
    <header className="mb-8 max-w-3xl">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-terra">{kicker}</p>
      <h1 className="mt-2 font-display text-4xl leading-tight text-ink sm:text-5xl">{title}</h1>
      <p className="mt-4 text-lg leading-relaxed text-muted">{lede}</p>
    </header>
  );
}

export function Flash({ notice, error }: { notice?: string; error?: string }) {
  const ok = flashMessage(notice, NOTICES);
  const bad = flashMessage(error, ERRORS);
  if (!notice && !error) return null;
  return (
    <div className="mb-6 space-y-3">
      {notice && ok ? <p className="rounded-2xl border border-sage/40 bg-soft px-4 py-3 text-sm text-ink">{ok}</p> : null}
      {error && bad ? <p className="rounded-2xl border border-bad/40 bg-soft px-4 py-3 text-sm text-ink">{bad}</p> : null}
    </div>
  );
}

export function Field({
  label,
  name,
  defaultValue,
  type = "text",
  required,
  hint,
  autoComplete,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  type?: string;
  required?: boolean;
  hint?: string;
  autoComplete?: string;
}) {
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      <input className={inputClass} name={name} type={type} defaultValue={defaultValue} required={required} autoComplete={autoComplete} />
      {hint ? <span className="mt-1 block text-xs text-muted">{hint}</span> : null}
    </label>
  );
}

export function TextArea({
  label,
  name,
  defaultValue,
  rows = 5,
  required,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  rows?: number;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      <textarea className={inputClass} name={name} rows={rows} defaultValue={defaultValue} required={required} />
    </label>
  );
}

export function CheckField({
  label,
  name,
  defaultChecked,
  hint,
}: {
  label: string;
  name: string;
  defaultChecked?: boolean;
  hint?: string;
}) {
  return (
    <label className="flex items-start gap-3 rounded-2xl border border-line bg-paper px-3 py-3">
      <input type="hidden" name={name} value="no" />
      <input className="mt-1" type="checkbox" name={name} value="yes" defaultChecked={defaultChecked} />
      <span>
        <span className="block font-semibold">{label}</span>
        {hint ? <span className="block text-sm text-muted">{hint}</span> : null}
      </span>
    </label>
  );
}

export function Prose({ text }: { text: string }) {
  const blocks = text.split(/\n\n+/);
  return (
    <div className="space-y-4 text-base leading-relaxed text-ink">
      {blocks.map((block, index) =>
        block.startsWith("## ") ? (
          <h2 key={index} className="font-display text-2xl">
            {block.slice(3)}
          </h2>
        ) : (
          <p key={index}>{block}</p>
        ),
      )}
    </div>
  );
}

export function DataTable({ headers, children }: { headers: string[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-3xl border border-line">
      <table className="min-w-full border-collapse text-left text-sm">
        <thead className="bg-soft text-ink">
          <tr>
            {headers.map((header) => (
              <th key={header} className="px-3 py-3 font-semibold">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line bg-elev">{children}</tbody>
      </table>
    </div>
  );
}

export function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}
