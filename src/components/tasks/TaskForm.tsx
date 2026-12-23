import { useState } from "react";
import type { FormEvent } from "react";
import type { NewTaskInput, Task, TaskPriority } from "../../types/task";
import { getLocalTodayIsoDate } from "../../utils/date";
import { taskFormSchema } from "../../utils/taskSchema";

export type TaskFormValues = Omit<NewTaskInput, "status">;
type FormErrors = Partial<Record<keyof TaskFormValues, string>>;

interface TaskFormProps {
  initialTask?: Task | null;
  isSubmitting?: boolean;
  onSubmit: (values: TaskFormValues) => Promise<boolean> | boolean;
  onCancelEdit?: () => void;
}

const inputClass =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30";

// Reusable create/edit form. Parent should pass key={task id} to reset when switching tasks.
export function TaskForm({
  initialTask = null,
  isSubmitting = false,
  onSubmit,
  onCancelEdit,
}: TaskFormProps) {
  const [title, setTitle] = useState(initialTask?.title ?? "");
  const [description, setDescription] = useState(initialTask?.description ?? "");
  const [category, setCategory] = useState(initialTask?.category ?? "General");
  const [priority, setPriority] = useState<TaskPriority>(
    initialTask?.priority ?? "Medium"
  );
  const [dueDate, setDueDate] = useState(
    initialTask?.dueDate ?? getLocalTodayIsoDate()
  );
  const [errors, setErrors] = useState<FormErrors>({});

  const isEditing = Boolean(initialTask);

  const clearError = (field: keyof TaskFormValues) => {
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const resetFields = () => {
    setTitle("");
    setDescription("");
    setCategory("General");
    setPriority("Medium");
    setDueDate(getLocalTodayIsoDate());
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const parsed = taskFormSchema.safeParse({
      title,
      description,
      category,
      priority,
      dueDate,
    });

    if (!parsed.success) {
      const nextErrors: FormErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof TaskFormValues | undefined;
        if (key && !nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const ok = await onSubmit(parsed.data);
    if (ok && !isEditing) resetFields();
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="grid gap-4 sm:grid-cols-2"
    >
      <div className="sm:col-span-2">
        <label htmlFor="task-title" className="block text-sm font-medium text-slate-700">
          Title
        </label>
        <input
          id="task-title"
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            clearError("title");
          }}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? "task-title-error" : undefined}
          placeholder="e.g., Finish React lab report"
          className={inputClass}
        />
        {errors.title && (
          <p id="task-title-error" className="mt-1 text-xs text-red-700">
            {errors.title}
          </p>
        )}
      </div>

      <div className="sm:col-span-2">
        <label htmlFor="task-description" className="block text-sm font-medium text-slate-700">
          Description
        </label>
        <textarea
          id="task-description"
          rows={2}
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            clearError("description");
          }}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? "task-desc-error" : undefined}
          placeholder="Optional notes or subtasks"
          className={inputClass}
        />
        {errors.description && (
          <p id="task-desc-error" className="mt-1 text-xs text-red-700">
            {errors.description}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="task-category" className="block text-sm font-medium text-slate-700">
          Category
        </label>
        <input
          id="task-category"
          type="text"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            clearError("category");
          }}
          aria-invalid={Boolean(errors.category)}
          aria-describedby={errors.category ? "task-cat-error" : undefined}
          className={inputClass}
        />
        {errors.category && (
          <p id="task-cat-error" className="mt-1 text-xs text-red-700">
            {errors.category}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="task-priority" className="block text-sm font-medium text-slate-700">
            Priority
          </label>
          <select
            id="task-priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
            className={inputClass}
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>

        <div>
          <label htmlFor="task-due-date" className="block text-sm font-medium text-slate-700">
            Due Date
          </label>
          <input
            id="task-due-date"
            type="date"
            value={dueDate}
            onChange={(e) => {
              setDueDate(e.target.value);
              clearError("dueDate");
            }}
            aria-invalid={Boolean(errors.dueDate)}
            aria-describedby={errors.dueDate ? "task-due-error" : undefined}
            className={inputClass}
          />
          {errors.dueDate && (
            <p id="task-due-error" className="mt-1 text-xs text-red-700">
              {errors.dueDate}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Saving..." : isEditing ? "Save Changes" : "Add Task"}
        </button>

        {isEditing && onCancelEdit && (
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onCancelEdit}
            className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
