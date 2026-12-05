import { PageIntro } from "@/components/ui";
import { FivePlate, PlateLegend } from "@/components/plate";
import { cardClass } from "@/components/styles";

export const metadata = { title: "The plate" };

export default function PlatePage() {
  return (
    <div>
      <PageIntro
        kicker="The plate"
        title="A plate cut into five, not a chart of amounts."
        lede="Empty Plate draws one circle and splits it into vegetable, fruit, grain, protein, and dairy. The wedges are the same size every day. Color names the group. Fill means yes. An outline means no."
      />
      <div className="grid items-center gap-8 lg:grid-cols-2">
        <div className={`${cardClass} flex justify-center`}>
          <FivePlate size={320} />
        </div>
        <div className="space-y-4">
          <PlateLegend />
          <p className="leading-relaxed text-muted">
            Clockwise from the top, the order is fixed: vegetable, fruit, grain, protein, dairy. That order is also the order GROUP_GAP uses when it lists groups marked no. You cannot drag a segment larger because you ate more of it. The plate is a mark, not a scale.
          </p>
          <p className="leading-relaxed text-muted">
            The open center keeps the drawing readable as a plate. It is not a sixth group. The terracotta rim is the edge of the day. Sage, wheat, and clay separate the segments so a quick glance still tells them apart in light or dark.
          </p>
        </div>
      </div>
      <section className="mt-10 grid gap-4 md:grid-cols-2">
        <article className={cardClass}>
          <h2 className="font-display text-2xl">What yes means</h2>
          <p className="mt-3 leading-relaxed text-muted">
            Yes means that group was part of the day. A mixed dish can mark more than one group. Greens and beans in the same pot can be vegetable and protein. Toast beside eggs can be grain and protein. You mark what was there.
          </p>
        </article>
        <article className={cardClass}>
          <h2 className="font-display text-2xl">What no means</h2>
          <p className="mt-3 leading-relaxed text-muted">
            No means that group was not part of the day. The segment stays empty. Empty is a recorded answer. It is not a missed target, and the app will not fill it in for you.
          </p>
        </article>
      </section>
    </div>
  );
}
