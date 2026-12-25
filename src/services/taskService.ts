import type { NewTaskInput, Task } from "../types/task";
import { getLocalTodayIsoDate } from "../utils/date";
import { dataUrl, delay } from "./helpers";

// Fetch initial tasks from public/data/tasks.json with a simulated delay
export async function fetchTasks(): Promise<Task[]> {
  await delay(400);

  const response = await fetch(dataUrl("tasks.json"));
  if (!response.ok) {
    throw new Error("Failed to load tasks.");
  }

  return (await response.json()) as Task[];
}

// Simulate creating a new task on the server and returning the saved record
export async function createTask(input: NewTaskInput): Promise<Task> {
  await delay(300);

  const today = getLocalTodayIsoDate();
  const uniqueId =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  return {
    ...input,
    id: uniqueId,
    createdAt: today,
  };
}

// Simulate updating an existing task
export async function updateTask(
  existingTask: Task,
  updates: Partial<NewTaskInput>
): Promise<Task> {
  await delay(300);

  return {
    ...existingTask,
    ...updates,
  };
}

// Simulate deleting a task by ID
export async function deleteTask(id: string): Promise<string> {
  await delay(250);
  return id;
}