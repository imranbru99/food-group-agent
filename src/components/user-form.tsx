import { saveUser } from "@/server/admin-actions";
import { CheckField, Field, TextArea } from "@/components/ui";
import { btnPrimary, inputClass, labelClass } from "@/components/styles";

type UserValues = {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  tableNote: string;
  notifyOnGap: boolean;
  active: boolean;
  roleId: string;
};

export function UserForm({
  user,
  roles,
  actorIsAdmin,
}: {
  user?: UserValues;
  roles: { id: string; name: string }[];
  actorIsAdmin: boolean;
}) {
  return (
    <form action={saveUser} className="grid gap-4">
      {user ? <input type="hidden" name="id" value={user.id} /> : null}
      <Field label="Name" name="name" defaultValue={user?.name} required />
      <Field label="Email" name="email" type="email" defaultValue={user?.email} required autoComplete="off" />
      <Field
        label={user ? "New password" : "Password"}
        name="password"
        type="password"
        required={!user}
        hint={user ? "Leave blank to keep the current password." : "8 or more characters, with a letter and a number."}
        autoComplete="new-password"
      />
      <Field label="Phone" name="phone" defaultValue={user?.phone} />
      <Field label="Address" name="address" defaultValue={user?.address} />
      <TextArea label="Table note" name="tableNote" defaultValue={user?.tableNote} rows={3} />
      <CheckField label="Notify when GROUP_GAP files" name="notifyOnGap" defaultChecked={user ? user.notifyOnGap : true} />
      <CheckField label="Active" name="active" defaultChecked={user ? user.active : true} hint="Paused accounts cannot sign in." />
      {actorIsAdmin ? (
        <label>
          <span className={labelClass}>Role</span>
          <select className={inputClass} name="roleId" defaultValue={user?.roleId ?? roles.find((role) => role.name === "USER")?.id}>
            {roles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <p className="text-sm text-muted">Staff cannot change roles. A new account is created as USER.</p>
      )}
      <button className={btnPrimary} type="submit">
        Save account
      </button>
    </form>
  );
}
