import { prisma } from "@/lib/db";
import { saveSettings } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";
import { CheckField, Field, Flash, PageIntro, one } from "@/components/ui";
import { btnPrimary } from "@/components/styles";

export const metadata = { title: "Settings" };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ notice?: string; error?: string }> }) {
  await requirePermission("settings.write");
  const params = await searchParams;
  const rows = await prisma.setting.findMany();
  const map = Object.fromEntries(rows.map((row) => [row.key, row.value]));
  return (
    <div className="max-w-xl">
      <PageIntro
        kicker="Settings"
        title="The table and the flag."
        lede="gapEnabled controls whether GROUP_GAP may file. Turn it off to pause new filings without hiding days that are already written."
      />
      <Flash notice={one(params.notice)} error={one(params.error)} />
      <form action={saveSettings} className="grid gap-4">
        <Field label="Company name" name="companyName" defaultValue={map.companyName ?? "Empty Plate"} required />
        <Field label="Support email" name="supportEmail" type="email" defaultValue={map.supportEmail ?? "desk@emptyplate.test"} required />
        <Field label="Table name" name="tableName" defaultValue={map.tableName ?? "Clay table"} required />
        <CheckField
          label="gapEnabled"
          name="gapEnabled"
          defaultChecked={(map.gapEnabled ?? "true") === "true"}
          hint="When this is off, queueing and running GROUP_GAP refuses to file."
        />
        <button className={btnPrimary} type="submit">
          Save settings
        </button>
      </form>
    </div>
  );
}
