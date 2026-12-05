import Link from "next/link";
import { CLINICIAN_LINE, EVERY_GROUP } from "@/lib/constants";
import { gapList, type Marks } from "@/lib/gap";
import { FivePlate, PlateLegend } from "@/components/plate";
import { cardClass } from "@/components/styles";

const thursday: Marks = { vegetable: true, fruit: false, grain: true, protein: true, dairy: false };
const friday: Marks = { vegetable: true, fruit: true, grain: true, protein: true, dairy: true };

function Example({ title, date, marks }: { title: string; date: string; marks: Marks }) {
  const list = gapList(marks);
  return (
    <article className={cardClass}>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sage">{date}</p>
      <h3 className="mt-1 font-display text-2xl">{title}</h3>
      <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        <FivePlate marks={marks} size={180} />
        <div className="w-full">
          <PlateLegend marks={marks} />
          <p className="mt-4 font-semibold">{list === EVERY_GROUP ? list : `Groups marked no: ${list}`}</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">{CLINICIAN_LINE}</p>
        </div>
      </div>
    </article>
  );
}

export function WorkedExamples() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Example title="Thursday clay plate" date="Worked example" marks={thursday} />
      <Example title="Friday full plate" date="Worked example" marks={friday} />
      <p className="text-sm text-muted lg:col-span-2">
        These two plates show the rule. They are not a public feed of anyone&apos;s log. Signed-in days live on the{" "}
        <Link className="font-semibold text-terra" href="/login">
          desk
        </Link>
        .
      </p>
    </div>
  );
}
