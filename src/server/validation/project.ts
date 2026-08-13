import { z } from "zod";

export const projectInputSchema = z
  .object({
    name: z.string().trim().min(1, "Project name is required").max(80),
    description: z.string().trim().max(500).default(""),
    color: z
      .string()
      .trim()
      .regex(/^(#[0-9a-f]{6}|[a-z]+)$/i, "Invalid project color"),
    startsAt: z.coerce.date().nullable().optional(),
    endsAt: z.coerce.date().nullable().optional(),
  })
  .superRefine(({ startsAt, endsAt }, context) => {
    if (startsAt && endsAt && endsAt < startsAt) {
      context.addIssue({
        code: "custom",
        path: ["endsAt"],
        message: "Project end date must be after its start date",
      });
    }
  });
