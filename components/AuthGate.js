"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { ProfileProvider } from "@/contexts/ProfileContext";

export default function AuthGate({ children }) {
  const [session, setSession] = useState(undefined);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState("sign-in");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const fn =
      mode === "sign-in"
        ? supabase.auth.signInWithPassword({ email, password })
        : supabase.auth.signUp({ email, password });
    const { error } = await fn;
    setLoading(false);
    if (error) setError(error.message);
  }

  if (session === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-paper">
        <p className="font-mono text-sm text-ink/60">Loading ledger…</p>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center px-4">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <p className="text-xs tracking-[0.2em] uppercase text-teal-dark font-medium">
              Cloth Ledger
            </p>
            <h1 className="font-display text-3xl mt-1">Sign in to your books</h1>
          </div>
          <form
            onSubmit={handleSubmit}
            className="bg-white/60 border border-line rounded-lg p-6 space-y-4"
          >
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-md border border-line bg-white px-3 py-2 text-sm"
                placeholder="owner@yourshop.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-md border border-line bg-white px-3 py-2 text-sm"
                placeholder="••••••••"
              />
            </div>
            {error && <p className="text-sm text-rust">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-teal hover:bg-teal-dark text-white rounded-md py-2 text-sm font-medium transition-colors disabled:opacity-60"
            >
              {loading
                ? "Please wait…"
                : mode === "sign-in"
                ? "Sign in"
                : "Create account"}
            </button>
            <button
              type="button"
              onClick={() => setMode(mode === "sign-in" ? "sign-up" : "sign-in")}
              className="w-full text-xs text-ink/60 hover:text-ink"
            >
              {mode === "sign-in"
                ? "No account yet? Create one"
                : "Already have an account? Sign in"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return <ProfileProvider session={session}>{children}</ProfileProvider>;
}
