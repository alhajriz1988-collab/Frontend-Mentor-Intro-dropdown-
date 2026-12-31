import type { InvitedRole, ProjectRole } from "./project";

// نفس أشكال MemberResponse و InvitationResponse في الـ API
export interface Member {
  userId: string;
  email: string;
  role: ProjectRole;
  isYou: boolean;
}

export interface Invitation {
  id: number;
  role: InvitedRole;
  expiresAt: string;
}
