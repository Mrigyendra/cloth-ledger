"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabaseClient";
import StatCard from "@/components/StatCard";
import TransactionForm from "@/components/TransactionForm";

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

export default function DashboardPage() {
  const [date, setDate] = useState(todayStr());
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from("transactions")
      .select("*")
      .eq("entry_date", date)
      .order("created_at", { ascending: false });
    setRows(data || []);
    setLoading(false);
  }, [date]);

  useEffect(() => {
    load();
  }, [load]);

  const sum = (kind, mode) =>
    rows
      .filter((r) => r.kind === kind && (mode ? r.mode === mode : true))
      .reduce((a, r) => a + Number(r.amount), 0);

  const cashIncome = sum("income", "cash");
  const cashExpense = sum("expense", "cash");
  const onlineIncome = sum("income", "online");
  const onlineExpense = sum("expense", "online");
  const totalIncome = cashIncome + onlineIncome;
  const totalExpense = cashExpense + onlineExpense;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-ink/50">Viewing entries for</p>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="font-display text-lg bg-transparent border-b border-line focus:border-teal outline-none"
          />
        </div>
        <StatCard
          label="Net for day"
          value={totalIncome - totalExpense}
          accent={totalIncome - totalExpense >= 0 ? "teal" : "rust"}
          size="lg"
        />
      </div>

      <hr className="stitch" />

      {/* Side by side: cash vs online */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-3">
          <p className="text-sm font-medium text-mustard-dark uppercase tracking-wide">
            Cash
          </p>
          <div className="grid grid-cols-2 gap-3">
            <StatCard label="Income" value={cashIncome} accent="teal" />
            <StatCard label="Expense" value={cashExpense} accent="rust" />
          </div>
        </div>
        <div className="space-y-3 border-l border-dashed border-line pl-4">
          <p className="text-sm font-medium text-teal-dark uppercase tracking-wide">
            Online
          </p>
          <div className="grid grid-cols-2 gap-3">
            <StatCard label="Income" value={onlineIncome} accent="teal" />
            <StatCard label="Expense" value={onlineExpense} accent="rust" />
          </div>
        </div>
      </div>

      <hr className="stitch" />

      <div className="grid md:grid-cols-2 gap-6">
        <TransactionForm defaultDate={date} onSaved={load} />

        <div>
          <p className="text-sm font-medium text-ink/60 mb-2">
            Entries on {date}
          </p>
          <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
            {loading && <p className="text-sm text-ink/40">Loading…</p>}
            {!loading && rows.length === 0 && (
              <p className="text-sm text-ink/40">
                No entries yet for this date.
              </p>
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
                  <p className="text-xs text-ink/50 capitalize">
                    {r.mode} · {r.note || "—"}
                  </p>
                </div>
                <p
                  className={`tabular font-semibold ${
                    r.kind === "income" ? "text-teal-dark" : "text-rust"
                  }`}
                >
                  {r.kind === "income" ? "+" : "−"}Rs {Number(r.amount).toLocaleString("en-IN")}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
