import { prisma } from "@/lib/db";
import { deletePlan, deleteTestimonial, savePlan, saveTestimonial } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";
import { CheckField, Field, Flash, TextArea, one } from "@/components/ui";
import { btnDanger, btnPrimary, cardClass } from "@/components/styles";

export const metadata = { title: "Content" };

export default async function ContentPage({ searchParams }: { searchParams: Promise<{ notice?: string; error?: string }> }) {
  await requirePermission("content.write");
  const params = await searchParams;
  const [quotes, plans] = await Promise.all([
    prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-4xl">Site content</h1>
        <p className="mt-3 max-w-2xl text-muted">Testimonials and listed prices. Prices are information. There is no checkout.</p>
      </div>
      <Flash notice={one(params.notice)} error={one(params.error)} />
      <section className="space-y-4">
        <h2 className="font-display text-2xl">Testimonials</h2>
        {quotes.map((quote) => (
          <form key={quote.id} action={saveTestimonial} className={`${cardClass} grid gap-3`}>
            <input type="hidden" name="id" value={quote.id} />
            <Field label="Name" name="name" defaultValue={quote.name} />
            <Field label="Role" name="role" defaultValue={quote.role} />
            <TextArea label="Quote" name="quote" defaultValue={quote.quote} rows={3} />
            <Field label="Sort" name="sortOrder" defaultValue={String(quote.sortOrder)} />
            <CheckField label="Published" name="published" defaultChecked={quote.published} />
            <button className={btnPrimary} type="submit">
              Save quote
            </button>
          </form>
        ))}
        {quotes.map((quote) => (
          <form key={`${quote.id}-delete`} action={deleteTestimonial}>
            <input type="hidden" name="id" value={quote.id} />
            <button className={btnDanger} type="submit">
              Remove {quote.name}
            </button>
          </form>
        ))}
        <form action={saveTestimonial} className={`${cardClass} grid gap-3`}>
          <h3 className="font-semibold">New quote</h3>
          <Field label="Name" name="name" />
          <Field label="Role" name="role" />
          <TextArea label="Quote" name="quote" rows={3} />
          <Field label="Sort" name="sortOrder" defaultValue="10" />
          <CheckField label="Published" name="published" defaultChecked />
          <button className={btnPrimary} type="submit">
            Add quote
          </button>
        </form>
      </section>
      <section className="space-y-4">
        <h2 className="font-display text-2xl">Plans</h2>
        {plans.map((plan) => (
          <form key={plan.id} action={savePlan} className={`${cardClass} grid gap-3`}>
            <input type="hidden" name="id" value={plan.id} />
            <Field label="Name" name="name" defaultValue={plan.name} />
            <Field label="Price" name="price" defaultValue={plan.price} />
            <Field label="Period" name="period" defaultValue={plan.period} />
            <TextArea label="Description" name="description" defaultValue={plan.description} rows={2} />
            <TextArea label="Features" name="features" defaultValue={plan.features} rows={4} />
            <Field label="Sort" name="sortOrder" defaultValue={String(plan.sortOrder)} />
            <CheckField label="Highlighted" name="highlighted" defaultChecked={plan.highlighted} />
            <button className={btnPrimary} type="submit">
              Save plan
            </button>
          </form>
        ))}
        {plans.map((plan) => (
          <form key={`${plan.id}-delete`} action={deletePlan}>
            <input type="hidden" name="id" value={plan.id} />
            <button className={btnDanger} type="submit">
              Remove {plan.name}
            </button>
          </form>
        ))}
        <form action={savePlan} className={`${cardClass} grid gap-3`}>
          <h3 className="font-semibold">New plan</h3>
          <Field label="Name" name="name" />
          <Field label="Price" name="price" />
          <Field label="Period" name="period" />
          <TextArea label="Description" name="description" rows={2} />
          <TextArea label="Features" name="features" rows={4} />
          <Field label="Sort" name="sortOrder" defaultValue="10" />
          <CheckField label="Highlighted" name="highlighted" />
          <button className={btnPrimary} type="submit">
            Add plan
          </button>
        </form>
      </section>
    </div>
  );
}
