"use client";

import { useState } from "react";

export default function ShareButton({ pollId }: { pollId: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const url = `${window.location.origin}/poll/${pollId}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      onClick={handleCopy}
      className="flex-1 rounded-lg bg-indigo-600 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 active:scale-95 transition-all"
    >
      {copied ? "Link copied!" : "Copy share link"}
    </button>
  );
}
