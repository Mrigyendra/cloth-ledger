"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabaseClient";
import StatCard from "@/components/StatCard";

function daysAgoStr(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

export default function TransactionsPage() {
  const [from, setFrom] = useState(daysAgoStr(6));
  const [to, setTo] = useState(daysAgoStr(0));
  const [modeFilter, setModeFilter] = useState("all");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    let query = supabase
      .from("transactions")
      .select("*")
      .gte("entry_date", from)
      .lte("entry_date", to)
      .order("entry_date", { ascending: false })
      .order("created_at", { ascending: false });
    if (modeFilter !== "all") query = query.eq("mode", modeFilter);
    const { data } = await query;
    setRows(data || []);
    setLoading(false);
  }, [from, to, modeFilter]);

  useEffect(() => {
    load();
  }, [load]);

  async function remove(id) {
    await supabase.from("transactions").delete().eq("id", id);
    load();
  }

  const totalIncome = rows
    .filter((r) => r.kind === "income")
    .reduce((a, r) => a + Number(r.amount), 0);
  const totalExpense = rows
    .filter((r) => r.kind === "expense")
    .reduce((a, r) => a + Number(r.amount), 0);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl">Transactions</h2>
        <p className="text-sm text-ink/50">
          Browse and filter your income and expense history.
        </p>
      </div>

      <div className="bg-white/60 border border-line rounded-lg p-4 flex flex-wrap items-end gap-4">
        <div>
          <label className="block text-xs text-ink/50 mb-1">From</label>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="rounded-md border border-line px-2 py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-ink/50 mb-1">To</label>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="rounded-md border border-line px-2 py-1.5 text-sm"
          />
        </div>
        <div className="flex rounded-md border border-line overflow-hidden text-sm">
          {["all", "cash", "online"].map((m) => (
            <button
              key={m}
              onClick={() => setModeFilter(m)}
              className={`px-3 py-1.5 capitalize ${
                modeFilter === m ? "bg-mustard text-white" : "bg-white text-ink/70"
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <StatCard label="Income" value={totalIncome} accent="teal" />
        <StatCard label="Expense" value={totalExpense} accent="rust" />
        <StatCard label="Net" value={totalIncome - totalExpense} accent="ink" />
      </div>

      <hr className="stitch" />

      <div className="space-y-2">
        {loading && <p className="text-sm text-ink/40">Loading…</p>}
        {!loading && rows.length === 0 && (
          <p className="text-sm text-ink/40">No entries in this range.</p>
        )}
        {rows.map((r) => (
          <div
            key={r.id}
            className="flex items-center justify-between bg-white/50 border border-line rounded-md px-3 py-2 text-sm"
          >
            <div>
              <p className="font-medium">
                {r.category || (r.kind === "income" ? "Income" : "Expense")}
              </p>
              <p className="text-xs text-ink/50">
                {r.entry_date} · <span className="capitalize">{r.mode}</span>{" "}
                {r.note ? `· ${r.note}` : ""}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <p
                className={`tabular font-semibold ${
                  r.kind === "income" ? "text-teal-dark" : "text-rust"
                }`}
              >
                {r.kind === "income" ? "+" : "−"}Rs{" "}
                {Number(r.amount).toLocaleString("en-IN")}
              </p>
              <button
                onClick={() => remove(r.id)}
                className="text-xs text-ink/30 hover:text-rust"
                title="Delete entry"
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
