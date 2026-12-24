import { useEffect, useMemo, useRef, useState } from "react";
import { TaskCard } from "../components/tasks/TaskCard";
import { TaskForm } from "../components/tasks/TaskForm";
import type { TaskFormValues } from "../components/tasks/TaskForm";
import { ConfirmDialog } from "../components/ui/ConfirmDialog";
import { EmptyState } from "../components/ui/EmptyState";
import { ErrorMessage } from "../components/ui/ErrorMessage";
import { Loader } from "../components/ui/Loader";
import { useTaskStore } from "../store/taskStore";
import type {
  PriorityFilter,
  SortOption,
  StatusFilter,
} from "../store/taskStore";
import type { Task, TaskPriority } from "../types/task";

const PRIORITY_RANK: Record<TaskPriority, number> = {
  High: 3,
  Medium: 2,
  Low: 1,
};

const controlClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30";

// Protected task workspace orchestrating reusable task and UI components
export function TasksPage() {
  const tasks = useTaskStore((state) => state.tasks);
  const hasLoaded = useTaskStore((state) => state.hasLoaded);
  const isLoading = useTaskStore((state) => state.isLoading);
  const isSaving = useTaskStore((state) => state.isSaving);
  const error = useTaskStore((state) => state.error);

  const searchQuery = useTaskStore((state) => state.searchQuery);
  const statusFilter = useTaskStore((state) => state.statusFilter);
  const priorityFilter = useTaskStore((state) => state.priorityFilter);
  const sortBy = useTaskStore((state) => state.sortBy);

  const loadTasks = useTaskStore((state) => state.loadTasks);
  const addTask = useTaskStore((state) => state.addTask);
  const editTask = useTaskStore((state) => state.editTask);
  const removeTask = useTaskStore((state) => state.removeTask);
  const toggleTaskStatus = useTaskStore((state) => state.toggleTaskStatus);
  const setSearchQuery = useTaskStore((state) => state.setSearchQuery);
  const setStatusFilter = useTaskStore((state) => state.setStatusFilter);
  const setPriorityFilter = useTaskStore((state) => state.setPriorityFilter);
  const setSortBy = useTaskStore((state) => state.setSortBy);
  const resetFilters = useTaskStore((state) => state.resetFilters);
  const clearError = useTaskStore((state) => state.clearError);

  // Ephemeral UI state stays local to the page instead of Zustand
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const formRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  const visibleTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = tasks.filter((task) => {
      if (statusFilter !== "all" && task.status !== statusFilter) return false;
      if (priorityFilter !== "all" && task.priority !== priorityFilter) {
        return false;
      }
      if (!q) return true;
      return (
        task.title.toLowerCase().includes(q) ||
        task.description.toLowerCase().includes(q) ||
        task.category.toLowerCase().includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "dueDate-asc") return a.dueDate.localeCompare(b.dueDate);
      if (sortBy === "dueDate-desc") return b.dueDate.localeCompare(a.dueDate);
      if (sortBy === "priority") {
        return PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
      }
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [tasks, searchQuery, statusFilter, priorityFilter, sortBy]);

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleFormSubmit = async (values: TaskFormValues) => {
    clearError();
    if (editingTask) {
      const ok = await editTask(editingTask.id, values);
      if (ok) setEditingTask(null);
      return ok;
    }

    return addTask({ ...values, status: "Pending" });
  };

  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;
    const target = taskToDelete;
    const ok = await removeTask(target.id);
    setTaskToDelete(null);
    if (ok && editingTask?.id === target.id) setEditingTask(null);
  };

  const pendingCount = tasks.filter((t) => t.status === "Pending").length;
  const completedCount = tasks.length - pendingCount;
  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    statusFilter !== "all" ||
    priorityFilter !== "all";

  return (
    <section className="space-y-6">
      <div
        ref={formRef}
        className="scroll-mt-20 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="mb-5">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            My Tasks
          </h1>
          <p className="text-sm text-slate-600">
            {pendingCount} pending · {completedCount} completed · {tasks.length}{" "}
            total
          </p>
        </div>

        {error && hasLoaded && (
          <div className="mb-4">
            <ErrorMessage message={error} />
          </div>
        )}

        <TaskForm
          key={editingTask?.id ?? "new"}
          initialTask={editingTask}
          isSubmitting={isSaving}
          onSubmit={handleFormSubmit}
          onCancelEdit={() => setEditingTask(null)}
        />
      </div>

      {/* Search, Filter, Sort */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 sm:grid-cols-4">
          <div className="sm:col-span-2">
            <label htmlFor="task-search" className="sr-only">
              Search tasks
            </label>
            <input
              id="task-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, description, or category..."
              className={controlClass}
            />
          </div>

          <div>
            <label htmlFor="status-filter" className="sr-only">
              Filter by status
            </label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className={controlClass}
            >
              <option value="all">All statuses</option>
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div>
            <label htmlFor="priority-filter" className="sr-only">
              Filter by priority
            </label>
            <select
              id="priority-filter"
              value={priorityFilter}
              onChange={(e) =>
                setPriorityFilter(e.target.value as PriorityFilter)
              }
              className={controlClass}
            >
              <option value="all">All priorities</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <span>Sort by</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              <option value="dueDate-asc">Due date (earliest)</option>
              <option value="dueDate-desc">Due date (latest)</option>
              <option value="priority">Priority (High to Low)</option>
              <option value="newest">Newest created</option>
            </select>
          </label>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-medium text-indigo-600 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Task List States */}
      {(isLoading || (!hasLoaded && !error)) ? (
        <Loader label="Loading tasks..." />
      ) : !hasLoaded && error ? (
        <ErrorMessage message={error} onRetry={() => void loadTasks()} />
      ) : tasks.length === 0 ? (
        <EmptyState
          title="No tasks yet"
          description="Add your first task using the form above to get started."
        />
      ) : visibleTasks.length === 0 ? (
        <EmptyState
          title="No tasks match the current filters"
          description="Try adjusting your search query or clearing the active filters."
        >
          <button
            type="button"
            onClick={resetFilters}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            Reset filters
          </button>
        </EmptyState>
      ) : (
        <ul className="space-y-3">
          {visibleTasks.map((task) => (
            <li key={task.id}>
              <TaskCard
                task={task}
                isBusy={isSaving}
                onToggleStatus={(id) => void toggleTaskStatus(id)}
                onEdit={handleEdit}
                onRequestDelete={(t) => setTaskToDelete(t)}
              />
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(taskToDelete)}
        title="Delete task?"
        message={
          taskToDelete
            ? `Are you sure you want to delete "${taskToDelete.title}"? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete"
        isBusy={isSaving}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setTaskToDelete(null)}
      />
    </section>
  );
}