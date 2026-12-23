import { Link } from "react-router-dom";
import type { Task, TaskPriority } from "../../types/task";

const PRIORITY_BADGE: Record<TaskPriority, string> = {
  High: "bg-red-50 text-red-700 border-red-200",
  Medium: "bg-amber-50 text-amber-800 border-amber-200",
  Low: "bg-slate-100 text-slate-700 border-slate-200",
};

interface TaskCardProps {
  task: Task;
  isBusy?: boolean;
  onToggleStatus: (id: string) => void;
  onEdit: (task: Task) => void;
  onRequestDelete: (task: Task) => void;
}

// Presentational card for a single task item
export function TaskCard({
  task,
  isBusy = false,
  onToggleStatus,
  onEdit,
  onRequestDelete,
}: TaskCardProps) {
  const isCompleted = task.status === "Completed";

  return (
    <article className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
      <div className="flex min-w-0 items-start gap-3">
        <input
          type="checkbox"
          checked={isCompleted}
          disabled={isBusy}
          onChange={() => onToggleStatus(task.id)}
          aria-label={`Mark "${task.title}" as ${isCompleted ? "Pending" : "Completed"}`}
          className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
        />

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={`/tasks/${task.id}`}
              className={`text-sm font-semibold hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                isCompleted ? "text-slate-400 line-through" : "text-slate-900"
              }`}
            >
              {task.title}
            </Link>
            <span
              className={`rounded-full border px-2 py-0.5 text-xs font-medium ${PRIORITY_BADGE[task.priority]}`}
            >
              {task.priority}
            </span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
              {task.category}
            </span>
            <span className="rounded-full border border-slate-200 px-2 py-0.5 text-xs text-slate-600">
              {task.status}
            </span>
          </div>

          {task.description && (
            <p className="mt-1 text-sm text-slate-600">{task.description}</p>
          )}

          <p className="mt-1 text-xs text-slate-500">
            Due: {task.dueDate} · Created: {task.createdAt}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
        <button
          type="button"
          disabled={isBusy}
          onClick={() => onEdit(task)}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50"
        >
          Edit
        </button>
        <button
          type="button"
          disabled={isBusy}
          onClick={() => onRequestDelete(task)}
          className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:opacity-50"
        >
          Delete
        </button>
      </div>
    </article>
  );
}
