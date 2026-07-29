"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [opening, setOpening] = useState("");
  const [active, setActive] = useState(null); // customer id being acted on
  const [entryKind, setEntryKind] = useState("sale");
  const [entryAmount, setEntryAmount] = useState("");
  const [entryMode, setEntryMode] = useState("cash");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from("customer_balances")
      .select("*")
      .order("name");
    setCustomers(data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function addCustomer(e) {
    e.preventDefault();
    if (!name.trim()) return;
    const { error } = await supabase.from("customers").insert({
      name: name.trim(),
      phone: phone || null,
      opening_balance: Number(opening) || 0,
    });
    if (error) {
      setError(error.message);
      return;
    }
    setName("");
    setPhone("");
    setOpening("");
    load();
  }

  async function addEntry(customerId) {
    if (!entryAmount || Number(entryAmount) <= 0) {
      setError("Enter an amount greater than 0.");
      return;
    }
    const { error } = await supabase.from("credit_entries").insert({
      customer_id: customerId,
      kind: entryKind,
      amount: Number(entryAmount),
      mode: entryKind === "payment" ? entryMode : null,
    });
    if (error) {
      setError(error.message);
      return;
    }
    setEntryAmount("");
    setActive(null);
    load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl">Credit Customers</h2>
        <p className="text-sm text-ink/50">
          Track who owes you, and record payments as they clear their dues.
        </p>
      </div>

      <form
        onSubmit={addCustomer}
        className="bg-white/60 border border-line rounded-lg p-4 grid sm:grid-cols-4 gap-3"
      >
        <input
          placeholder="Customer name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded-md border border-line px-3 py-2 text-sm sm:col-span-2"
        />
        <input
          placeholder="Phone (optional)"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="rounded-md border border-line px-3 py-2 text-sm"
        />
        <input
          type="number"
          placeholder="Opening due (Rs)"
          value={opening}
          onChange={(e) => setOpening(e.target.value)}
          className="rounded-md border border-line px-3 py-2 text-sm tabular"
        />
        <button
          type="submit"
          className="sm:col-span-4 bg-ink hover:bg-black text-paper rounded-md py-2 text-sm font-medium transition-colors"
        >
          Add customer
        </button>
      </form>

      {error && <p className="text-sm text-rust">{error}</p>}

      <hr className="stitch" />

      <div className="space-y-3">
        {loading && <p className="text-sm text-ink/40">Loading…</p>}
        {!loading && customers.length === 0 && (
          <p className="text-sm text-ink/40">No credit customers yet.</p>
        )}
        {customers.map((c) => (
          <div
            key={c.id}
            className="bg-white/60 border border-line rounded-lg p-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">{c.name}</p>
                <p className="text-xs text-ink/50">{c.phone || "No phone"}</p>
              </div>
              <div className="text-right">
                <p className="text-[11px] uppercase text-ink/50">Balance due</p>
                <p
                  className={`tabular text-lg font-semibold ${
                    c.balance > 0 ? "text-rust" : "text-teal-dark"
                  }`}
                >
                  Rs {Number(c.balance).toLocaleString("en-IN")}
                </p>
              </div>
            </div>

            {active === c.id ? (
              <div className="mt-3 pt-3 border-t border-dashed border-line grid sm:grid-cols-4 gap-2 items-center">
                <div className="flex rounded-md border border-line overflow-hidden text-xs sm:col-span-1">
                  {["sale", "payment"].map((k) => (
                    <button
                      key={k}
                      onClick={() => setEntryKind(k)}
                      className={`flex-1 py-2 capitalize ${
                        entryKind === k
                          ? k === "sale"
                            ? "bg-rust text-white"
                            : "bg-teal text-white"
                          : "bg-white text-ink/70"
                      }`}
                    >
                      {k === "sale" ? "New sale" : "Payment"}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  placeholder="Amount"
                  value={entryAmount}
                  onChange={(e) => setEntryAmount(e.target.value)}
                  className="rounded-md border border-line px-3 py-2 text-sm tabular"
                />
                {entryKind === "payment" && (
                  <select
                    value={entryMode}
                    onChange={(e) => setEntryMode(e.target.value)}
                    className="rounded-md border border-line px-3 py-2 text-sm"
                  >
                    <option value="cash">Cash</option>
                    <option value="online">Online</option>
                  </select>
                )}
                <div className="flex gap-2">
                  <button
                    onClick={() => addEntry(c.id)}
                    className="flex-1 bg-ink text-paper rounded-md py-2 text-sm"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setActive(null)}
                    className="px-3 text-sm text-ink/50"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setActive(c.id)}
                className="mt-3 text-xs text-teal-dark font-medium hover:underline"
              >
                + Record sale or payment
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
