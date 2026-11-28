import { Response } from "express";
import { z } from "zod";

export const taskIdSchema = z.object({
  id: z.string().trim().uuid("Invalid task ID"),
});

export const taskQuerySchema = z.object({
  page: z.coerce
    .number()
    .int("Page must be an integer")
    .min(1, "Page must be at least 1")
    .default(1),

  limit: z.coerce
    .number()
    .int("Limit must be an integer")
    .min(1, "Limit must be at least 1")
    .max(100, "Limit cannot exceed 100")
    .default(2),
});

export const taskBodySchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(150, "Title cannot exceed 150 characters"),

  description: z
    .string()
    .trim()
    .max(1000, "Description cannot exceed 1000 characters")
    .optional()
    .default(""),

  status: z.string().trim().min(1, "Status is required"),

  createdAt: z.string().trim().min(1, "Created date is required"),
});

export type TaskBody = z.infer<typeof taskBodySchema>;

export const validationError = (res: Response, error: z.ZodError) => {
  return res.status(400).json({
    msg: "Validation failed",
    errors: error.flatten().fieldErrors,
  });
};
