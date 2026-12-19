import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import logoImg from "../../assets/logo.jpg";

// Top navigation bar with branding, signed-in user name and logout action
export function Navbar() {
  const session = useAuthStore((state) => state.session);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2.5 sm:px-6"
      >
        <Link
          to="/tasks"
          className="group flex items-center gap-3 text-lg font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
        >
          <img
            src={logoImg}
            alt=""
            aria-hidden="true"
            className="h-11 w-auto shrink-0 object-contain"
          />
          <span className="bg-gradient-to-r from-blue-700 via-indigo-600 to-amber-600 bg-clip-text text-xl font-bold tracking-tight text-transparent transition group-hover:from-blue-800 group-hover:to-orange-600">
            Task Manager
          </span>
        </Link>

        {session ? (
          <div className="flex items-center gap-3 sm:gap-4">
            <span className="hidden text-sm text-slate-600 sm:inline">
              Hi,{" "}
              <span className="font-medium text-slate-900">
                {session.user.name}
              </span>
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1"
            >
              Logout
            </button>
          </div>
        ) : (
          <Link
            to="/login"
            className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-sm font-medium text-white transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1"
          >
            Sign In
          </Link>
        )}
      </nav>
    </header>
  );
}