import { contactAction } from "@/server/auth-actions";
import { publicBrand } from "@/lib/settings";
import { Flash, Field, PageIntro, TextArea, one } from "@/components/ui";
import { btnPrimary, cardClass } from "@/components/styles";

export const metadata = { title: "Contact" };

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const params = await searchParams;
  const brand = await publicBrand();
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_0.8fr]">
      <div>
        <PageIntro
          kicker="Contact"
          title="Write the clay table."
          lede={`Messages are stored for ${brand.companyName}. Nothing is emailed. If you need a person, use ${brand.supportEmail} or the publisher details beside the form.`}
        />
        <Flash notice={one(params.notice)} error={one(params.error)} />
        <form action={contactAction} className="grid gap-4">
          <Field label="Name" name="name" required autoComplete="name" />
          <Field label="Email" name="email" type="email" required autoComplete="email" />
          <Field label="Subject" name="subject" required />
          <TextArea label="Message" name="message" required rows={6} />
          <button className={btnPrimary} type="submit">
            Send to the desk
          </button>
        </form>
      </div>
      <aside className={cardClass}>
        <h2 className="font-display text-2xl">People</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">Desk: {brand.supportEmail}</p>
        <p className="mt-4 font-semibold">Imran Ahmed</p>
        <p className="text-sm">Email: me@imrandev.bd</p>
        <p className="text-sm">
          GitHub:{" "}
          <a className="underline" href="https://github.com/imranbru99">
            https://github.com/imranbru99
          </a>
        </p>
        <p className="mt-4 text-sm leading-relaxed text-muted">
          Ask how a filing is worded, how gapEnabled works, or how to open a household seat. Do not send medical records through this form.
        </p>
      </aside>
    </div>
  );
}
