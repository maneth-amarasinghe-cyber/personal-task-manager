import { z } from "zod";

// Validation rules shared by the task form and tests
export const taskFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(120, "Title must be 120 characters or fewer"),
  description: z
    .string()
    .trim()
    .max(500, "Description must be 500 characters or fewer"),
  category: z
    .string()
    .trim()
    .min(1, "Category is required")
    .max(50, "Category must be 50 characters or fewer"),
  priority: z.enum(["Low", "Medium", "High"]),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Select a valid due date"),
});
