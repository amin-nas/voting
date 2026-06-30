export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center gap-6">
      <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
        Polls that are simple<br className="hidden sm:block" /> to create and share
      </h1>
      <p className="max-w-md text-lg text-slate-500">
        Build a poll in seconds. Share a link. See results in real time.
        No account needed to vote.
      </p>
      <a
        href="/create"
        className="mt-2 rounded-xl bg-indigo-600 px-8 py-3 text-base font-semibold text-white shadow-sm hover:bg-indigo-700 active:scale-95 transition-all"
      >
        Create a poll
      </a>
      <p className="text-sm text-slate-400">
        Sign in with your email — no password required.
      </p>
    </div>
  );
}
