import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import VoteForm from "./VoteForm";

export default async function PollPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: poll } = await supabase
    .from("polls")
    .select("id, question, expires_at, options(id, label, position)")
    .eq("id", id)
    .single();

  if (!poll) notFound();

  const expired = poll.expires_at ? new Date(poll.expires_at) < new Date() : false;

  const options = [...(poll.options as { id: string; label: string; position: number }[])].sort(
    (a, b) => a.position - b.position
  );

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-indigo-500">Poll</p>
        <h1 className="mt-1 text-2xl font-bold leading-snug">{poll.question}</h1>
      </div>

      {expired ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm text-center text-slate-500">
          This poll has closed.{" "}
          <a href={`/poll/${id}/results`} className="text-indigo-600 font-medium hover:underline">
            View results →
          </a>
        </div>
      ) : (
        <VoteForm pollId={poll.id} options={options} />
      )}
    </div>
  );
}
