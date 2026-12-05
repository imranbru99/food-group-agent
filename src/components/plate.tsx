import { GROUP_LABELS, GROUPS, type GroupName } from "@/lib/constants";
import { yesNo } from "@/lib/format";

const COLORS: Record<GroupName, string> = {
  vegetable: "var(--sage)",
  fruit: "var(--terra)",
  grain: "var(--wheat)",
  protein: "var(--clay)",
  dairy: "var(--sage-soft)",
};

function ringPath(index: number) {
  const cx = 50;
  const cy = 50;
  const outer = 46;
  const inner = 17;
  const slice = (Math.PI * 2) / 5;
  const gap = 0.06;
  const a0 = -Math.PI / 2 + index * slice + gap;
  const a1 = -Math.PI / 2 + (index + 1) * slice - gap;
  const point = (radius: number, angle: number) => [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
  const [x0, y0] = point(outer, a0);
  const [x1, y1] = point(outer, a1);
  const [x2, y2] = point(inner, a1);
  const [x3, y3] = point(inner, a0);
  const n = (value: number) => value.toFixed(2);
  return `M ${n(x0)} ${n(y0)} A ${outer} ${outer} 0 0 1 ${n(x1)} ${n(y1)} L ${n(x2)} ${n(y2)} A ${inner} ${inner} 0 0 0 ${n(x3)} ${n(y3)} Z`;
}

export function FivePlate({
  marks,
  size = 240,
}: {
  marks?: Partial<Record<GroupName, boolean>>;
  size?: number;
}) {
  const filled = (name: GroupName) => (marks ? marks[name] === true : true);
  const label = marks
    ? `Five-segment plate. ${GROUPS.map((name) => `${name} ${yesNo(filled(name))}`).join(", ")}.`
    : "Five-segment plate with vegetable, fruit, grain, protein, and dairy.";

  return (
    <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={label} className="max-w-full">
      <circle cx="50" cy="50" r="48.2" fill="var(--elev)" stroke="var(--terra)" strokeWidth="1.6" />
      {GROUPS.map((name, index) => (
        <path
          key={name}
          d={ringPath(index)}
          fill={filled(name) ? COLORS[name] : "transparent"}
          stroke={COLORS[name]}
          strokeWidth={filled(name) ? 0 : 1.5}
        />
      ))}
      <circle cx="50" cy="50" r="15.2" fill="var(--paper)" stroke="var(--line)" strokeWidth="0.8" />
    </svg>
  );
}

export function PlateLegend({ marks }: { marks?: Partial<Record<GroupName, boolean>> }) {
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {GROUPS.map((name) => {
        const on = marks ? marks[name] === true : true;
        return (
          <li key={name} className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-paper px-3 py-2">
            <span className="flex items-center gap-2 font-semibold">
              <span className="inline-block h-3 w-3 rounded-full" style={{ background: COLORS[name] }} />
              {GROUP_LABELS[name]}
            </span>
            <span className="text-sm uppercase tracking-wide text-muted">{marks ? (on ? "Yes" : "No") : "Equal share"}</span>
          </li>
        );
      })}
    </ul>
  );
}
