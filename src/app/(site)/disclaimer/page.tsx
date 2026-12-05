import { CLINICIAN_LINE } from "@/lib/constants";
import { PageIntro } from "@/components/ui";
import { cardClass } from "@/components/styles";

export const metadata = { title: "Disclaimer" };

export default function DisclaimerPage() {
  return (
    <div>
      <PageIntro
        kicker="Disclaimer"
        title="A food log, kept in plain words."
        lede="Empty Plate records whether five groups were part of one day. It does not interpret an empty segment, rank a household, or replace a conversation with a clinician."
      />
      <div className={`${cardClass} max-w-3xl`}>
        <p className="font-display text-3xl leading-snug">{CLINICIAN_LINE}</p>
      </div>
      <div className="mt-6 max-w-3xl space-y-4 leading-relaxed text-muted">
        <p>
          The GROUP_GAP job repeats the groups you marked no, or it says every group was marked. It adds the sentence above. It stops there. Bring the page if it helps you talk. Let the clinician lead.
        </p>
        <p>
          Essays on the journal explain how the plate works. They are not day logs and they are not instructions for changing what you eat.
        </p>
      </div>
    </div>
  );
}
