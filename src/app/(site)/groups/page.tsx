import { GROUP_LABELS, GROUPS } from "@/lib/constants";
import { PageIntro } from "@/components/ui";
import { cardClass } from "@/components/styles";

const copy: Record<(typeof GROUPS)[number], string> = {
  vegetable: "Leaves, roots, squash, peppers, and other vegetables that were part of the day. A handful of herbs used only as a garnish can stay unmarked if you would not call them part of the day.",
  fruit: "Fruit that was part of the day, whole or cut. Juice you actually drank can count if you treat it as fruit for that day. The mark is still yes or no, not a volume.",
  grain: "Bread, rice, oats, tortillas, pasta, and other grains. If the day had none of them, mark grain no. The segment does not care which grain it was.",
  protein: "Beans, eggs, meat, fish, tofu, and other protein foods that were part of the day. A day can mark protein yes from beans alone. You do not have to name the food in the mark itself.",
  dairy: "Milk, yogurt, cheese, and other dairy foods that were part of the day. If they stayed in the door, mark dairy no. A plant drink is not dairy unless you decide, outside this app, that your household files it that way. The app will not recode the group for you.",
};

export const metadata = { title: "Five groups" };

export default function GroupsPage() {
  return (
    <div>
      <PageIntro
        kicker="Groups"
        title="Five names, used exactly."
        lede="The filing uses vegetable, fruit, grain, protein, and dairy. Those spellings are the record. The labels on the plate are the same words, only capitalized for reading."
      />
      <div className="grid gap-4">
        {GROUPS.map((name) => (
          <article key={name} className={cardClass}>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-terra">{name}</p>
            <h2 className="mt-1 font-display text-3xl">{GROUP_LABELS[name]}</h2>
            <p className="mt-3 max-w-3xl leading-relaxed text-muted">{copy[name]}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
