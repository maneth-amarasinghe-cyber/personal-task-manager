import { Outlet } from "react-router-dom";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";

// Shared shell that wraps every child route with the Navbar and Footer
export function Layout() {
  // A button (not a #hash link) so it does not conflict with HashRouter
  const skipToMain = () => {
    document.getElementById("main-content")?.focus();
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <button
        type="button"
        onClick={skipToMain}
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-indigo-700 focus:shadow"
      >
        Skip to main content
      </button>
      <Navbar />
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 focus:outline-none sm:px-6"
      >
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}