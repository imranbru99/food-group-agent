import Link from "next/link";
import { prisma } from "@/lib/db";
import { PageIntro } from "@/components/ui";
import { btnPrimary, cardClass } from "@/components/styles";

export const metadata = { title: "Pricing" };

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div>
      <PageIntro
        kicker="Pricing"
        title="A listed price, not a checkout."
        lede="The numbers below are what the clay table publishes. This site does not charge a card. If you want a household seat, write to the desk and a person will answer."
      />
      <div className="grid gap-4 lg:grid-cols-3">
        {plans.map((plan) => (
          <article key={plan.id} className={`${cardClass} ${plan.highlighted ? "ring-2 ring-terra" : ""}`}>
            <h2 className="font-display text-3xl">{plan.name}</h2>
            <p className="mt-3 font-display text-4xl text-terra">
              {plan.price}
              <span className="ml-2 text-base text-muted">{plan.period}</span>
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted">{plan.description}</p>
            <ul className="mt-4 space-y-2 text-sm">
              {plan.features.split("\n").map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      <p className="mt-8">
        <Link className={btnPrimary} href="/contact">
          Ask the desk
        </Link>
      </p>
    </div>
  );
}
