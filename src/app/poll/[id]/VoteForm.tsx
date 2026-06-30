"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface Option {
  id: string;
  label: string;
  position: number;
}

export default function VoteForm({ pollId, options }: { pollId: string; options: Option[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [voted, setVoted] = useState(false);

  async function handleVote(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedId) {
      setError("Please select an option.");
      return;
    }
    setError("");
    setLoading(true);

    const supabase = createClient();
    const { error: voteError } = await supabase.from("votes").insert({
      poll_id: pollId,
      option_id: selectedId,
      voter_email: email.trim().toLowerCase(),
    });

    if (voteError) {
      if (voteError.code === "23505") {
        setError("You already voted in this poll.");
      } else {
        setError(voteError.message);
      }
      setLoading(false);
      return;
    }

    setVoted(true);
  }

  if (voted) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm text-center space-y-3">
        <div className="text-4xl">🎉</div>
        <p className="font-semibold text-lg">Vote recorded!</p>
        <a
          href={`/poll/${pollId}/results`}
          className="inline-block rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 active:scale-95 transition-all"
        >
          See results →
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={handleVote} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-slate-700">Choose an option</legend>
        {options.map((opt) => (
          <label
            key={opt.id}
            className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition-all ${
              selectedId === opt.id
                ? "border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200"
                : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
            }`}
          >
            <input
              type="radio"
              name="option"
              value={opt.id}
              checked={selectedId === opt.id}
              onChange={() => setSelectedId(opt.id)}
              className="accent-indigo-600"
            />
            <span className="text-base">{opt.label}</span>
          </label>
        ))}
      </fieldset>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Your email</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-base focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
        />
        <p className="mt-1 text-xs text-slate-400">Used to prevent duplicate votes. Not shared publicly.</p>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-indigo-600 py-3 text-base font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 active:scale-95 transition-all"
      >
        {loading ? "Submitting…" : "Submit vote"}
      </button>

      <p className="text-center text-sm">
        <a href={`/poll/${pollId}/results`} className="text-slate-400 hover:text-slate-600">
          See results without voting →
        </a>
      </p>
    </form>
  );
}
