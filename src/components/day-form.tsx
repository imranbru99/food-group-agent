import { GROUPS, GROUP_LABELS } from "@/lib/constants";
import { dayInput } from "@/lib/format";
import { saveDay } from "@/server/day-actions";
import { Field, TextArea } from "@/components/ui";
import { btnPrimary, inputClass, labelClass } from "@/components/styles";

type DayValues = {
  id: string;
  label: string;
  markedOn: Date;
  aside: string;
  vegetable: boolean;
  fruit: boolean;
  grain: boolean;
  protein: boolean;
  dairy: boolean;
  userId?: string;
};

export function DayForm({
  day,
  users,
}: {
  day?: DayValues;
  users?: { id: string; name: string; email: string }[];
}) {
  return (
    <form action={saveDay} className="grid gap-4">
      {day ? <input type="hidden" name="id" value={day.id} /> : null}
      <Field label="Name this day" name="label" defaultValue={day?.label} required hint="A short name such as Thursday clay plate." />
      <Field label="Date" name="markedOn" type="date" defaultValue={day ? dayInput(day.markedOn) : ""} required />
      {users ? (
        <label>
          <span className={labelClass}>Person</span>
          <select className={inputClass} name="userId" defaultValue={day?.userId ?? users[0]?.id}>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name} ({user.email})
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <fieldset className="grid gap-3">
        <legend className="mb-2 font-semibold">Five groups</legend>
        <p className="text-sm text-muted">Yes means that group was part of the day. No means it was not. Segment size stays equal either way.</p>
        {GROUPS.map((name) => {
          const current = day ? day[name] : undefined;
          return (
            <div key={name} className="rounded-2xl border border-line bg-paper px-3 py-3">
              <p className="font-semibold">{GROUP_LABELS[name]}</p>
              <p className="text-xs text-muted">Filed as {name}</p>
              <div className="mt-2 flex gap-4">
                <label className="flex items-center gap-2">
                  <input type="radio" name={name} value="yes" required defaultChecked={current === true} /> Yes
                </label>
                <label className="flex items-center gap-2">
                  <input type="radio" name={name} value="no" defaultChecked={current === false} /> No
                </label>
              </div>
            </div>
          );
        })}
      </fieldset>
      <TextArea label="Aside" name="aside" defaultValue={day?.aside} rows={4} />
      <button className={btnPrimary} type="submit">
        Save day
      </button>
    </form>
  );
}
