export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl items-center px-6">
      <div>
        <p className="text-sm font-medium uppercase tracking-wide text-blue-600">
          Quiz Builder
        </p>
        <h1 className="mt-3 text-4xl font-semibold text-slate-950">
          Project initialized.
        </h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-slate-600">
          Frontend and backend workspaces are ready for the quiz schema, API,
          and UI implementation.
        </p>
      </div>
    </main>
  );
}
