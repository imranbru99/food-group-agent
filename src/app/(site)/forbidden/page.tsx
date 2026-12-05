import Link from "next/link";
import { PageIntro } from "@/components/ui";
import { btnGhost, btnPrimary } from "@/components/styles";

export const metadata = { title: "Forbidden" };

export default function ForbiddenPage() {
  return (
    <div>
      <PageIntro
        kicker="Forbidden"
        title="This desk does not open for that account."
        lede="Household accounts stay on their own days. Staff cannot delete users or edit roles. If you followed a link you should be able to open, sign in with the matching role."
      />
      <div className="flex flex-wrap gap-3">
        <Link className={btnPrimary} href="/desk">
          My days
        </Link>
        <Link className={btnGhost} href="/">
          Home
        </Link>
      </div>
    </div>
  );
}
