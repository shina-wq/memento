export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
      <h1 className="text-4xl font-semibold tracking-tight">Memento</h1>
      <p className="max-w-md text-lg text-zinc-600 dark:text-zinc-400">
        Record a meeting. Get a transcript, a summary and your action items.
      </p>
    </main>
  );
}
