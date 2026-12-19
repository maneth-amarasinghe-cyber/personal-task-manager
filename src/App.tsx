import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/layout/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { NotFoundPage } from "./pages/NotFoundPage";

// Temporary placeholder until the LoginPage commit is added
function LoginPlaceholder() {
  return (
    <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm">
      <h1 className="text-xl font-semibold text-slate-900">Sign In</h1>
      <p className="mt-2 text-sm text-slate-600">
        Authentication screen is coming next.
      </p>
    </div>
  );
}

// Temporary placeholder until the TasksPage commit is added
function TasksPlaceholder() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-xl font-semibold text-slate-900">My Tasks</h1>
      <p className="mt-2 text-sm text-slate-600">
        Task workspace is coming next.
      </p>
    </div>
  );
}

// HashRouter keeps routes working on GitHub Pages without server rewrites
function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Navigate to="/tasks" replace />} />
          <Route path="/login" element={<LoginPlaceholder />} />
          <Route
            path="/tasks"
            element={
              <ProtectedRoute>
                <TasksPlaceholder />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}

export default App;