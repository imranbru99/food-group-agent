import { SiteFrame } from "@/components/site-frame";
import { publicBrand } from "@/lib/settings";
import { getSessionUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [user, brand] = await Promise.all([getSessionUser(), publicBrand().catch(() => ({ companyName: "Empty Plate", supportEmail: "desk@emptyplate.test", tableName: "Clay table" }))]);
  return (
    <SiteFrame user={user} companyName={brand.companyName}>
      {children}
    </SiteFrame>
  );
}
