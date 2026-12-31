import type { Invitation } from "../types/member";
import type { InvitedRole } from "../types/project";
import { send } from "./api";

export async function changeRole(
  projectId: number,
  userId: string,
  role: InvitedRole,
) {
  await send(`/api/projects/${projectId}/members/${userId}`, "PUT", { role });
}

export async function removeMember(projectId: number, userId: string) {
  await send(`/api/projects/${projectId}/members/${userId}`, "DELETE");
}

export async function createInvitation(
  projectId: number,
  role: InvitedRole,
): Promise<Invitation & { token: string }> {
  const response = await send(
    `/api/projects/${projectId}/invitations`,
    "POST",
    { role },
  );
  return response.json();
}

export async function revokeInvitation(projectId: number, id: number) {
  await send(`/api/projects/${projectId}/invitations/${id}`, "DELETE");
}

export async function acceptInvitation(
  token: string,
): Promise<{ projectId: number }> {
  const response = await send(`/api/invitations/${token}/accept`, "POST");
  return response.json();
}
