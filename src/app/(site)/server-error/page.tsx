import Link from "next/link";
import { PageIntro } from "@/components/ui";
import { btnGhost, btnPrimary } from "@/components/styles";

export const metadata = { title: "Server error" };

export default function ServerErrorPage() {
  return (
    <div>
      <PageIntro
        kicker="Server error"
        title="The page did not finish."
        lede="Empty Plate does not publish a /500 route. This page is the stable place to land when a render fails. Day marks already saved are not rolled back by a page error."
      />
      <div className="flex flex-wrap gap-3">
        <Link className={btnPrimary} href="/">
          Home
        </Link>
        <Link className={btnGhost} href="/contact">
          Contact
        </Link>
      </div>
    </div>
  );
}
