"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function TransactionForm({ defaultDate, onSaved }) {
  const [kind, setKind] = useState("income");
  const [mode, setMode] = useState("cash");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!amount || Number(amount) <= 0) {
      setError("Enter an amount greater than 0.");
      return;
    }
    setSaving(true);
    const { error } = await supabase.from("transactions").insert({
      entry_date: defaultDate,
      kind,
      mode,
      amount: Number(amount),
      category: category || null,
      note: note || null,
    });
    setSaving(false);
    if (error) {
      setError(error.message);
      return;
    }
    setAmount("");
    setCategory("");
    setNote("");
    onSaved?.();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white/60 border border-line rounded-lg p-4 space-y-3"
    >
      <div className="grid grid-cols-2 gap-3">
        <div className="flex rounded-md border border-line overflow-hidden text-sm">
          {["income", "expense"].map((k) => (
            <button
              type="button"
              key={k}
              onClick={() => setKind(k)}
              className={`flex-1 py-2 capitalize transition-colors ${
                kind === k
                  ? k === "income"
                    ? "bg-teal text-white"
                    : "bg-rust text-white"
                  : "bg-white text-ink/70"
              }`}
            >
              {k}
            </button>
          ))}
        </div>
        <div className="flex rounded-md border border-line overflow-hidden text-sm">
          {["cash", "online"].map((m) => (
            <button
              type="button"
              key={m}
              onClick={() => setMode(m)}
              className={`flex-1 py-2 capitalize transition-colors ${
                mode === m ? "bg-mustard text-white" : "bg-white text-ink/70"
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <input
          type="number"
          step="0.01"
          placeholder="Amount (Rs)"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="rounded-md border border-line px-3 py-2 text-sm tabular"
        />
        <input
          type="text"
          placeholder="Category (e.g. Fabric, Rent)"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-md border border-line px-3 py-2 text-sm"
        />
      </div>

      <input
        type="text"
        placeholder="Note (optional)"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        className="w-full rounded-md border border-line px-3 py-2 text-sm"
      />

      {error && <p className="text-sm text-rust">{error}</p>}

      <button
        type="submit"
        disabled={saving}
        className="w-full bg-ink hover:bg-black text-paper rounded-md py-2 text-sm font-medium transition-colors disabled:opacity-60"
      >
        {saving ? "Saving…" : "Add entry"}
      </button>
    </form>
  );
}
