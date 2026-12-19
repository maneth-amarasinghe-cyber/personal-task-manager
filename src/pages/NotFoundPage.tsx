import { Link } from "react-router-dom";

// Fallback view rendered for unmatched routes
export function NotFoundPage() {
  return (
    <section className="mx-auto flex max-w-lg flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
      <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">
        404
      </p>
      <h1 className="mt-2 text-2xl font-bold text-slate-900">
        Page not found
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        The page you are looking for does not exist or may have moved.
      </p>
      <Link
        to="/tasks"
        className="mt-6 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
      >
        Back to tasks
      </Link>
    </section>
  );
}