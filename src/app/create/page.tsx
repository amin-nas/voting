"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function CreatePage() {
  const router = useRouter();
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function updateOption(index: number, value: string) {
    setOptions((prev) => prev.map((o, i) => (i === index ? value : o)));
  }

  function addOption() {
    if (options.length < 10) setOptions((prev) => [...prev, ""]);
  }

  function removeOption(index: number) {
    if (options.length > 2) setOptions((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const filled = options.filter((o) => o.trim());
    if (filled.length < 2) {
      setError("Add at least 2 options.");
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      router.push("/auth/login?next=/create");
      return;
    }

    const { data: poll, error: pollError } = await supabase
      .from("polls")
      .insert({ question: question.trim(), owner_id: user.id })
      .select("id")
      .single();

    if (pollError || !poll) {
      setError(pollError?.message ?? "Failed to create poll.");
      setLoading(false);
      return;
    }

    const { error: optError } = await supabase.from("options").insert(
      filled.map((label, position) => ({ poll_id: poll.id, label: label.trim(), position }))
    );

    if (optError) {
      setError(optError.message);
      setLoading(false);
      return;
    }

    router.push(`/poll/${poll.id}`);
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Create a poll</h1>
        <p className="mt-1 text-slate-500">Fill in your question and options, then share the link.</p>
      </div>

      <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Question</label>
          <input
            type="text"
            required
            autoFocus
            maxLength={280}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="What should we do this weekend?"
            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-base focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700">Options</label>
          {options.map((opt, i) => (
            <div key={i} className="flex gap-2">
              <input
                type="text"
                value={opt}
                maxLength={120}
                onChange={(e) => updateOption(i, e.target.value)}
                placeholder={`Option ${i + 1}`}
                className="flex-1 rounded-lg border border-slate-300 px-4 py-2.5 text-base focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
              {options.length > 2 && (
                <button
                  type="button"
                  onClick={() => removeOption(i)}
                  className="px-3 text-slate-400 hover:text-red-500 transition-colors"
                  aria-label="Remove option"
                >
                  ✕
                </button>
              )}
            </div>
          ))}
          {options.length < 10 && (
            <button
              type="button"
              onClick={addOption}
              className="text-sm text-indigo-600 hover:text-indigo-800 font-medium"
            >
              + Add option
            </button>
          )}
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-indigo-600 py-3 text-base font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 active:scale-95 transition-all"
        >
          {loading ? "Creating…" : "Create poll"}
        </button>
      </form>
    </div>
  );
}
