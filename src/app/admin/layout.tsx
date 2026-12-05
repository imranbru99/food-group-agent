import { AdminFrame } from "@/components/admin-frame";
import { gapEnabled } from "@/lib/settings";
import { requireDesk } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireDesk();
  const gapOn = await gapEnabled();
  return (
    <AdminFrame user={user} gapOn={gapOn}>
      {children}
    </AdminFrame>
  );
}
