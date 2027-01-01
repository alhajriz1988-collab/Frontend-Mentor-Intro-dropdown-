import type { InvitedRole } from "../../types/project";
import { fieldClass } from "../ui/styles";

interface RoleSelectProps {
  label: string;
  value: InvitedRole;
  disabled: boolean;
  onChange: (role: InvitedRole) => void;
}

export default function RoleSelect({
  label,
  value,
  disabled,
  onChange,
}: RoleSelectProps) {
  return (
    <select
      aria-label={label}
      value={value}
      disabled={disabled}
      onChange={(event) => onChange(event.target.value as InvitedRole)}
      className={`${fieldClass} h-10 px-3 text-base`}
    >
      <option value="Member">Member</option>
      <option value="Viewer">Viewer</option>
    </select>
  );
}
