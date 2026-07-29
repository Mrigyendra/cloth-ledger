"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { supabase } from "@/lib/supabaseClient";
import { useProfile } from "@/contexts/ProfileContext";
import StatCard from "@/components/StatCard";

function daysAgoStr(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

const TEAL = "#3D6B63";
const RUST = "#A6503F";
const MUSTARD = "#B8853F";
const INK = "#2B2620";

export default function AdminPage() {
  const { profile, loading: profileLoading } = useProfile();
  const [rows, setRows] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState(13); // days

  const load = useCallback(async () => {
    setLoading(true);
    const from = daysAgoStr(range);
    const { data: txns } = await supabase
      .from("transactions")
      .select("*, profiles(full_name, shop_name)")
      .gte("entry_date", from)
      .order("entry_date", { ascending: true });
    const { data: bal } = await supabase
      .from("customer_balances")
      .select("*")
      .order("balance", { ascending: false });
    setRows(txns || []);
    setCustomers(bal || []);
    setLoading(false);
  }, [range]);

  useEffect(() => {
    if (profile?.is_admin) load();
  }, [profile?.is_admin, load]);

  // Daily income vs expense series for the bar chart
  const dailySeries = useMemo(() => {
    const map = {};
    rows.forEach((r) => {
      if (!map[r.entry_date]) map[r.entry_date] = { date: r.entry_date, income: 0, expense: 0 };
      map[r.entry_date][r.kind] += Number(r.amount);
    });
    return Object.values(map).sort((a, b) => a.date.localeCompare(b.date));
  }, [rows]);

  // Cash vs online split
  const modeSplit = useMemo(() => {
    const cash = rows.filter((r) => r.mode === "cash").reduce((a, r) => a + Number(r.amount), 0);
    const online = rows.filter((r) => r.mode === "online").reduce((a, r) => a + Number(r.amount), 0);
    return [
      { name: "Cash", value: cash },
      { name: "Online", value: online },
    ];
  }, [rows]);

  // Per-staff breakdown
  const byStaff = useMemo(() => {
    const map = {};
    rows.forEach((r) => {
      const name = r.profiles?.full_name || r.profiles?.shop_name || "Unnamed staff";
      if (!map[name]) map[name] = { name, income: 0, expense: 0 };
      map[name][r.kind] += Number(r.amount);
    });
    return Object.values(map).sort((a, b) => b.income - a.income);
  }, [rows]);

  const totalIncome = rows.filter((r) => r.kind === "income").reduce((a, r) => a + Number(r.amount), 0);
  const totalExpense = rows.filter((r) => r.kind === "expense").reduce((a, r) => a + Number(r.amount), 0);
  const totalCreditDue = customers.reduce((a, c) => a + Math.max(Number(c.balance), 0), 0);

  if (profileLoading) {
    return <p className="text-sm text-ink/40">Loading…</p>;
  }

  if (!profile?.is_admin) {
    return (
      <div className="bg-white/60 border border-line rounded-lg p-6 text-center">
        <p className="font-display text-xl mb-1">Admins only</p>
        <p className="text-sm text-ink/50">
          This dashboard is restricted. Ask an existing admin to grant your
          account access if you believe this is a mistake.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="font-display text-2xl">Admin Dashboard</h2>
          <p className="text-sm text-ink/50">
            Combined view across every staff member's entries.
          </p>
        </div>
        <div className="flex rounded-md border border-line overflow-hidden text-sm">
          {[6, 13, 29].map((d) => (
            <button
              key={d}
              onClick={() => setRange(d)}
              className={`px-3 py-1.5 ${
                range === d ? "bg-mustard text-white" : "bg-white text-ink/70"
              }`}
            >
              {d + 1}d
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <StatCard label="Total income" value={totalIncome} accent="teal" size="lg" />
        <StatCard label="Total expense" value={totalExpense} accent="rust" size="lg" />
        <StatCard
          label="Credit outstanding"
          value={totalCreditDue}
          accent="mustard"
          size="lg"
        />
      </div>

      <hr className="stitch" />

      {loading ? (
        <p className="text-sm text-ink/40">Loading charts…</p>
      ) : (
        <>
          <div className="bg-white/60 border border-line rounded-lg p-4">
            <p className="text-sm font-medium text-ink/60 mb-3">
              Daily income vs expense
            </p>
            <div style={{ width: "100%", height: 280 }}>
              <ResponsiveContainer>
                <BarChart data={dailySeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#D8D0BF" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip
                    formatter={(v) => `Rs ${Number(v).toLocaleString("en-IN")}`}
                  />
                  <Legend />
                  <Bar dataKey="income" name="Income" fill={TEAL} radius={[3, 3, 0, 0]} />
                  <Bar dataKey="expense" name="Expense" fill={RUST} radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-white/60 border border-line rounded-lg p-4">
              <p className="text-sm font-medium text-ink/60 mb-3">
                Cash vs online split
              </p>
              <div style={{ width: "100%", height: 240 }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={modeSplit}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={3}
                    >
                      <Cell fill={MUSTARD} />
                      <Cell fill={TEAL} />
                    </Pie>
                    <Tooltip
                      formatter={(v) => `Rs ${Number(v).toLocaleString("en-IN")}`}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white/60 border border-line rounded-lg p-4">
              <p className="text-sm font-medium text-ink/60 mb-3">
                By staff member
              </p>
              <div className="space-y-2 max-h-[240px] overflow-y-auto pr-1">
                {byStaff.length === 0 && (
                  <p className="text-sm text-ink/40">No entries in range.</p>
                )}
                {byStaff.map((s) => (
                  <div
                    key={s.name}
                    className="flex items-center justify-between text-sm border-b border-dashed border-line pb-2"
                  >
                    <p className="font-medium">{s.name}</p>
                    <p className="tabular">
                      <span className="text-teal-dark">
                        +{Number(s.income).toLocaleString("en-IN")}
                      </span>{" "}
                      <span className="text-rust">
                        −{Number(s.expense).toLocaleString("en-IN")}
                      </span>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white/60 border border-line rounded-lg p-4">
            <p className="text-sm font-medium text-ink/60 mb-3">
              Top credit customers by amount owed
            </p>
            <div className="space-y-2">
              {customers.slice(0, 8).map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between text-sm"
                >
                  <p>{c.name}</p>
                  <p
                    className={`tabular font-medium ${
                      c.balance > 0 ? "text-rust" : "text-teal-dark"
                    }`}
                  >
                    Rs {Number(c.balance).toLocaleString("en-IN")}
                  </p>
                </div>
              ))}
              {customers.length === 0 && (
                <p className="text-sm text-ink/40">No credit customers yet.</p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
