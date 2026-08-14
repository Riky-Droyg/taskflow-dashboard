export type ServerInvitation = {
  id: string;
  projectId: string;
  email: string;
  role: string;
  permission: "admin" | "executor";
  status: "pending" | "expired";
  expiresAt: string;
  createdAt: string;
};
