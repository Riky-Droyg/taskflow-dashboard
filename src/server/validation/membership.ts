import { z } from "zod";

export const membershipInputSchema = z
  .object({
    userId: z.string().trim().min(1, "Member is required"),
    role: z.string().trim().min(2, "Role must contain at least 2 characters").max(60),
    permission: z.enum(["OWNER", "ADMIN", "EXECUTOR"]),
  })
  .strict();

export const membershipUpdateSchema = membershipInputSchema.omit({ userId: true }).strict();
export const userSearchSchema = z.string().trim().min(2, "Enter at least 2 characters").max(80);
