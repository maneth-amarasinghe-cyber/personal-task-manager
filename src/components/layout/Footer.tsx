// Footer shown at the bottom of every page
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-slate-600 sm:flex-row sm:px-6">
        <p>&copy; {year} Personal Task Manager. Built with React and TypeScript.</p>
        <p>Demo mode: changes are kept in memory and reset when you refresh.</p>
      </div>
    </footer>
  );
}