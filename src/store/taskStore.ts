import { create } from "zustand";
import type {
  NewTaskInput,
  Task,
  TaskPriority,
  TaskStatus,
} from "../types/task";
import {
  createTask,
  deleteTask,
  fetchTasks,
  updateTask,
} from "../services/taskService";

export type StatusFilter = "all" | TaskStatus;
export type PriorityFilter = "all" | TaskPriority;
export type SortOption = "dueDate-asc" | "dueDate-desc" | "priority" | "newest";

interface TaskState {
  tasks: Task[];
  hasLoaded: boolean;
  isLoading: boolean; // Initial list loading
  isSaving: boolean; // Create, update, or delete in progress
  error: string | null;

  searchQuery: string;
  statusFilter: StatusFilter;
  priorityFilter: PriorityFilter;
  sortBy: SortOption;

  loadTasks: () => Promise<void>;
  addTask: (input: NewTaskInput) => Promise<boolean>;
  editTask: (id: string, updates: Partial<NewTaskInput>) => Promise<boolean>;
  removeTask: (id: string) => Promise<boolean>;
  toggleTaskStatus: (id: string) => Promise<boolean>;

  setSearchQuery: (query: string) => void;
  setStatusFilter: (status: StatusFilter) => void;
  setPriorityFilter: (priority: PriorityFilter) => void;
  setSortBy: (sort: SortOption) => void;
  resetFilters: () => void;
  clearError: () => void;
}

const DEFAULT_FILTERS = {
  searchQuery: "",
  statusFilter: "all" as StatusFilter,
  priorityFilter: "all" as PriorityFilter,
  sortBy: "dueDate-asc" as SortOption,
};

function toMessage(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback;
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  hasLoaded: false,
  isLoading: false,
  isSaving: false,
  error: null,
  ...DEFAULT_FILTERS,

  // Loads JSON once so later CRUD changes are not overwritten by a refetch
  loadTasks: async () => {
    if (get().hasLoaded) return;
    set({ isLoading: true, error: null });
    try {
      const tasks = await fetchTasks();
      set({ tasks, hasLoaded: true, isLoading: false });
    } catch (err) {
      set({ isLoading: false, error: toMessage(err, "Failed to load tasks.") });
    }
  },

  addTask: async (input) => {
    set({ isSaving: true, error: null });
    try {
      const created = await createTask(input);
      set((state) => ({ tasks: [created, ...state.tasks], isSaving: false }));
      return true;
    } catch (err) {
      set({ isSaving: false, error: toMessage(err, "Failed to create task.") });
      return false;
    }
  },

  editTask: async (id, updates) => {
    const existing = get().tasks.find((task) => task.id === id);
    if (!existing) {
      set({ error: "Task not found." });
      return false;
    }

    set({ isSaving: true, error: null });
    try {
      const updated = await updateTask(existing, updates);
      set((state) => ({
        tasks: state.tasks.map((task) => (task.id === id ? updated : task)),
        isSaving: false,
      }));
      return true;
    } catch (err) {
      set({ isSaving: false, error: toMessage(err, "Failed to update task.") });
      return false;
    }
  },

  removeTask: async (id) => {
    set({ isSaving: true, error: null });
    try {
      await deleteTask(id);
      set((state) => ({
        tasks: state.tasks.filter((task) => task.id !== id),
        isSaving: false,
      }));
      return true;
    } catch (err) {
      set({ isSaving: false, error: toMessage(err, "Failed to delete task.") });
      return false;
    }
  },

  toggleTaskStatus: async (id) => {
    const existing = get().tasks.find((task) => task.id === id);
    if (!existing) return false;

    const nextStatus: TaskStatus =
      existing.status === "Completed" ? "Pending" : "Completed";
    return get().editTask(id, { status: nextStatus });
  },

  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setStatusFilter: (statusFilter) => set({ statusFilter }),
  setPriorityFilter: (priorityFilter) => set({ priorityFilter }),
  setSortBy: (sortBy) => set({ sortBy }),
  resetFilters: () => set({ ...DEFAULT_FILTERS }),
  clearError: () => set({ error: null }),
}));