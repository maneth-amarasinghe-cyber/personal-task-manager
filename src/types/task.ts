// Defines the allowed priority levels for a task
export type TaskPriority = "Low" | "Medium" | "High";

// Defines the allowed completion states for a task
export type TaskStatus = "Pending" | "Completed";

// Represents the full structure of a single task item
export interface Task {
  // Unique identifier for the task
  id: string;
  // Short title of the task
  title: string;
  // Detailed description of what the task involves
  description: string;
  // Category name used to group or filter tasks
  category: string;
  // Importance level of the task
  priority: TaskPriority;
  // Current status of the task
  status: TaskStatus;
  // Target completion date in YYYY-MM-DD format
  dueDate: string;
  // Date when the task was created
  createdAt: string;
}

// Shape of data submitted when creating a new task (id and createdAt are generated later)
export type NewTaskInput = Omit<Task, "id" | "createdAt">;