import { CLINICIAN_LINE } from "@/lib/constants";
import { PageIntro } from "@/components/ui";

export const metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <div className="max-w-3xl space-y-4 leading-relaxed">
      <PageIntro
        kicker="Terms"
        title="Use the plate as a log."
        lede="Empty Plate gives you a place to mark five groups for one day and to file the groups you marked no. That is the whole bargain."
      />
      <p>You are responsible for the yes and no answers you save. A mixed dish can mark more than one group. The app will not decide that for you.</p>
      <p>
        Staff may read and correct days when their role allows it. Staff may not delete users and may not edit roles. Those actions stay with an admin. Trying to post them from a staff session is refused.
      </p>
      <p>
        gapEnabled can pause new GROUP_GAP filings. Days already stored remain readable. Prices listed on the site are information. This deployment does not take payment.
      </p>
      <p>{CLINICIAN_LINE}</p>
      <p>If you do not accept that boundary, do not use the desk for decisions about care.</p>
    </div>
  );
}
