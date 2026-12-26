import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { TaskForm } from "../components/tasks/TaskForm";
import type { TaskFormValues } from "../components/tasks/TaskForm";
import { ConfirmDialog } from "../components/ui/ConfirmDialog";
import { EmptyState } from "../components/ui/EmptyState";
import { ErrorMessage } from "../components/ui/ErrorMessage";
import { Loader } from "../components/ui/Loader";
import { useTaskStore } from "../store/taskStore";
import type { Task, TaskPriority } from "../types/task";

const PRIORITY_BADGE: Record<TaskPriority, string> = {
  High: "bg-red-50 text-red-700 border-red-200",
  Medium: "bg-amber-50 text-amber-800 border-amber-200",
  Low: "bg-slate-100 text-slate-700 border-slate-200",
};

// Detailed task view with status toggle, inline edit, and confirmed delete
export function TaskDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const tasks = useTaskStore((state) => state.tasks);
  const hasLoaded = useTaskStore((state) => state.hasLoaded);
  const isLoading = useTaskStore((state) => state.isLoading);
  const isSaving = useTaskStore((state) => state.isSaving);
  const error = useTaskStore((state) => state.error);

  const loadTasks = useTaskStore((state) => state.loadTasks);
  const editTask = useTaskStore((state) => state.editTask);
  const removeTask = useTaskStore((state) => state.removeTask);
  const toggleTaskStatus = useTaskStore((state) => state.toggleTaskStatus);
  const clearError = useTaskStore((state) => state.clearError);

  const [isEditing, setIsEditing] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!hasLoaded && !isLoading) {
      void loadTasks();
    }
  }, [hasLoaded, isLoading, loadTasks]);

  const task = tasks.find((item) => item.id === id) ?? null;

  const handleEditSubmit = async (values: TaskFormValues) => {
    if (!task) return false;
    clearError();
    const ok = await editTask(task.id, values);
    if (ok) setIsEditing(false);
    return ok;
  };

  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;
    setIsDeleting(true);
    const ok = await removeTask(taskToDelete.id);
    setTaskToDelete(null);
    if (ok) {
      navigate("/tasks", { replace: true });
    } else {
      setIsDeleting(false);
    }
  };

  return (
    <section className="space-y-6">
      <div>
        <Link
          to="/tasks"
          className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          ← Back to tasks
        </Link>
      </div>

      {isLoading || isDeleting || (!hasLoaded && !error) ? (
        <Loader
          label={isDeleting ? "Deleting task..." : "Loading task details..."}
        />
      ) : !hasLoaded && error ? (
        <ErrorMessage message={error} onRetry={() => void loadTasks()} />
      ) : !task ? (
        <EmptyState
          title="Task not found"
          description="This task may have been removed or does not exist in the current session."
        >
          <Link
            to="/tasks"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            Return to My Tasks
          </Link>
        </EmptyState>
      ) : (
        <article className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${PRIORITY_BADGE[task.priority]}`}
                >
                  {task.priority}
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-700">
                  {task.category}
                </span>
                <span className="rounded-full border border-slate-200 px-2.5 py-0.5 text-xs text-slate-700">
                  {task.status}
                </span>
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                {task.title}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isSaving}
                onClick={() => void toggleTaskStatus(task.id)}
                className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50"
              >
                Mark as {task.status === "Completed" ? "Pending" : "Completed"}
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={() => setIsEditing((prev) => !prev)}
                className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50"
              >
                {isEditing ? "Close Editor" : "Edit Task"}
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={() => setTaskToDelete(task)}
                className="rounded-lg border border-red-200 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:opacity-50"
              >
                Delete
              </button>
            </div>
          </div>

          {error && <ErrorMessage message={error} />}

          <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
            {task.description || "No description provided."}
          </p>

          <dl className="grid gap-4 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs font-medium text-slate-500">Due Date</dt>
              <dd className="mt-1 font-semibold text-slate-900">
                {task.dueDate}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Created At</dt>
              <dd className="mt-1 font-semibold text-slate-900">
                {task.createdAt}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Task ID</dt>
              <dd className="mt-1 truncate font-mono text-xs text-slate-700">
                {task.id}
              </dd>
            </div>
          </dl>

          {isEditing && (
            <div className="border-t border-slate-100 pt-6">
              <h2 className="mb-4 text-lg font-semibold text-slate-900">
                Edit Task
              </h2>
              <TaskForm
                key={task.id}
                initialTask={task}
                isSubmitting={isSaving}
                onSubmit={handleEditSubmit}
                onCancelEdit={() => setIsEditing(false)}
              />
            </div>
          )}
        </article>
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