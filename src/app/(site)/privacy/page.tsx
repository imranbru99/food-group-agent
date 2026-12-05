import { PageIntro } from "@/components/ui";
import { publicBrand } from "@/lib/settings";

export const metadata = { title: "Privacy" };

export default async function PrivacyPage() {
  const brand = await publicBrand();
  return (
    <div className="max-w-3xl space-y-4 leading-relaxed">
      <PageIntro
        kicker="Privacy"
        title="What the clay table stores."
        lede={`${brand.companyName} keeps the marks you type and the filings GROUP_GAP writes. It does not sell the log, and this site has no checkout and no file upload.`}
      />
      <p>
        An account stores a name, an email, a password hash, and the optional phone, address, and table note you add. A day stores its date, label, five yes or no answers, an aside, and the filing text after the job runs. Contact messages store the words you submit. Notices and the audit trail store short descriptions of desk actions.
      </p>
      <p>
        Sign-in uses an httpOnly cookie signed with HS256. The cookie is not readable by page scripts. A session lasts seven days. Signing out clears it.
      </p>
      <p>
        Household accounts see their own days. Staff and admins with the matching permission see the table they are trusted with. Staff cannot delete a user or edit roles. You can ask {brand.supportEmail} to correct a profile field or to close an account. An admin performs the deletion.
      </p>
      <p>
        The database is a SQLite file on the machine that runs the desk. There is no mail provider and no remote model attached to a filing.
      </p>
    </div>
  );
}
