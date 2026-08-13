import { z } from "zod";

export const membershipInputSchema = z.object({
  userId: z.string().min(1),
  role: z.string().trim().min(1, "Role is required").max(60),
  permission: z.enum(["OWNER", "ADMIN", "EXECUTOR"]),
});
