import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import ShareButton from "./ShareButton";

export const revalidate = 10;

export default async function ResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: poll } = await supabase
    .from("polls")
    .select("id, question, options(id, label, position)")
    .eq("id", id)
    .single();

  if (!poll) notFound();

  const { data: votes } = await supabase
    .from("votes")
    .select("option_id")
    .eq("poll_id", id);

  const totalVotes = votes?.length ?? 0;

  const voteCounts: Record<string, number> = {};
  for (const v of votes ?? []) {
    voteCounts[v.option_id] = (voteCounts[v.option_id] ?? 0) + 1;
  }

  const options = [...(poll.options as { id: string; label: string; position: number }[])]
    .sort((a, b) => a.position - b.position)
    .map((opt) => ({ ...opt, count: voteCounts[opt.id] ?? 0 }));

  const maxCount = Math.max(...options.map((o) => o.count), 1);

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-indigo-500">Results</p>
        <h1 className="mt-1 text-2xl font-bold leading-snug">{poll.question}</h1>
        <p className="mt-1 text-sm text-slate-500">
          {totalVotes} {totalVotes === 1 ? "vote" : "votes"} total
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        {options.map((opt) => {
          const pct = totalVotes > 0 ? Math.round((opt.count / totalVotes) * 100) : 0;
          const isWinner = opt.count === maxCount && opt.count > 0;
          return (
            <div key={opt.id} className="space-y-1">
              <div className="flex justify-between text-sm font-medium">
                <span className={isWinner ? "text-indigo-700" : "text-slate-700"}>
                  {isWinner && "🏆 "}{opt.label}
                </span>
                <span className="text-slate-500">
                  {pct}% · {opt.count} vote{opt.count !== 1 ? "s" : ""}
                </span>
              </div>
              <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${isWinner ? "bg-indigo-500" : "bg-slate-300"}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <a
          href={`/poll/${id}`}
          className="flex-1 text-center rounded-lg border border-slate-300 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
        >
          Vote on this poll
        </a>
        <ShareButton pollId={id} />
      </div>
    </div>
  );
}
