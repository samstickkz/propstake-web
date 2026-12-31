"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { supabaseBrowser } from "@/lib/supabase-browser";

// The account customers are told to pay into. The app reads this row every time
// someone pays, so a save here is live at once, with no app update. Only admins
// can write it: the database policy checks is_admin(), not just this page.

type Phase = "loading" | "login" | "denied" | "ready";

type Settings = {
  bank_name: string;
  account_name: string;
  account_number: string;
  bank_enabled: boolean;
  currency: string;
  usd_rate: number;
  updated_at: string | null;
};

type Form = Pick<Settings, "bank_name" | "account_name" | "account_number" | "bank_enabled">;

type Change = {
  id: number;
  changed_at: string;
  changed_by_email: string | null;
  old_values: Partial<Settings>;
  new_values: Partial<Settings>;
  alert_delivered: boolean;
};

const COLUMNS =
  "bank_name, account_name, account_number, bank_enabled, currency, usd_rate, updated_at";

const toForm = (s: Settings): Form => ({
  bank_name: s.bank_name,
  account_name: s.account_name,
  account_number: s.account_number,
  bank_enabled: s.bank_enabled,
});

const clean = (f: Form): Form => ({
  bank_name: f.bank_name.trim(),
  account_name: f.account_name.trim(),
  account_number: f.account_number.replace(/\s/g, ""),
  bank_enabled: f.bank_enabled,
});

/** Why these details cannot be saved, or null when they can. */
function problem(f: Form): string | null {
  if (f.account_number && !/^\d{10}$/.test(f.account_number))
    return "The account number must be 10 digits.";
  if (f.bank_enabled && (!f.bank_name || !f.account_name || !f.account_number))
    return "Fill in the bank, name and number before turning bank transfer on.";
  return null;
}

const LABELS: Record<keyof Form, string> = {
  bank_enabled: "Bank transfer",
  bank_name: "Bank",
  account_name: "Account name",
  account_number: "Account number",
};

const show = (key: keyof Form, f: Form) =>
  key === "bank_enabled" ? (f.bank_enabled ? "On" : "Off") : f[key] || "Empty";

const HISTORY_LABELS = { ...LABELS, usd_rate: "Rate", currency: "Currency" };

const historyValue = (v: unknown) =>
  typeof v === "boolean" ? (v ? "On" : "Off") : v === "" || v == null ? "Empty" : String(v);

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });

const inputClass =
  "mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900";

export default function AdminBankDetailsPage() {
  const [phase, setPhase] = useState<Phase>("loading");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authErr, setAuthErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [saved, setSaved] = useState<Settings | null>(null);
  const [form, setForm] = useState<Form | null>(null);
  const [history, setHistory] = useState<Change[] | null>(null);
  const [historyErr, setHistoryErr] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [repeat, setRepeat] = useState("");

  // The database writes this list itself on every change; the page only reads it.
  const loadHistory = useCallback(async () => {
    const { data, error: err } = await supabaseBrowser
      .from("payment_settings_history")
      .select("id, changed_at, changed_by_email, old_values, new_values, alert_delivered")
      .order("id", { ascending: false })
      .limit(20);
    setHistoryErr(!!err);
    if (!err) setHistory(data as Change[]);
  }, []);

  const load = useCallback(async () => {
    const { data, error: err } = await supabaseBrowser
      .from("payment_settings")
      .select(COLUMNS)
      .eq("id", true)
      .single();
    if (err) {
      setError(err.message);
      return;
    }
    setSaved(data as Settings);
    setForm(toForm(data as Settings));
  }, []);

  const resolveSession = useCallback(async () => {
    const {
      data: { user },
    } = await supabaseBrowser.auth.getUser();
    if (!user) {
      setPhase("login");
      return;
    }
    const { data: profile } = await supabaseBrowser
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();
    if (profile?.role !== "admin") {
      setPhase("denied");
      return;
    }
    setPhase("ready");
    await Promise.all([load(), loadHistory()]);
  }, [load, loadHistory]);

  useEffect(() => {
    resolveSession();
  }, [resolveSession]);

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setAuthErr(null);
    const { error: err } = await supabaseBrowser.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (err) {
      setAuthErr(err.message);
      return;
    }
    setPhase("loading");
    resolveSession();
  }

  function edit(change: Partial<Form>) {
    setForm((f) => (f ? { ...f, ...change } : f));
    setError(null);
    setDone(false);
  }

  function review(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    const why = problem(clean(form));
    if (why) {
      setError(why);
      return;
    }
    setError(null);
    setRepeat("");
    setConfirming(true);
  }

  async function save() {
    if (!form || !saved) return;
    setBusy(true);
    let query = supabaseBrowser
      .from("payment_settings")
      .update({ ...clean(form), updated_at: new Date().toISOString() })
      .eq("id", true);
    // Only save over the version on screen, so two admins cannot silently
    // overwrite each other.
    query = saved.updated_at
      ? query.eq("updated_at", saved.updated_at)
      : query.is("updated_at", null);
    const { data, error: err } = await query.select(COLUMNS).maybeSingle();
    setBusy(false);
    setConfirming(false);
    if (err) {
      setError(`Not saved. ${err.message}`);
      return;
    }
    if (!data) {
      setError("Not saved. Someone else changed this, or you are no longer an admin. Reload the page.");
      return;
    }
    setSaved(data as Settings);
    setForm(toForm(data as Settings));
    setDone(true);
    loadHistory();
  }

  if (phase === "loading") {
    return <main className="p-10 text-gray-500">Loading…</main>;
  }

  if (phase === "login") {
    return (
      <main className="mx-auto max-w-sm px-4 py-20">
        <h1 className="font-display text-2xl font-semibold">Admin sign in</h1>
        <form onSubmit={signIn} className="mt-6 space-y-3">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="w-full rounded-lg border border-gray-300 px-3 py-2"
          />
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full rounded-lg border border-gray-300 px-3 py-2"
          />
          {authErr && <p className="text-sm text-red-600">{authErr}</p>}
          <button
            disabled={busy}
            className="w-full rounded-lg bg-emerald-600 py-2 font-semibold text-white disabled:opacity-60"
          >
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </main>
    );
  }

  if (phase === "denied") {
    return (
      <main className="mx-auto max-w-lg px-4 py-20">
        <h1 className="font-display text-2xl font-semibold">Not an admin</h1>
        <p className="mt-2 text-gray-600">This account cannot change bank details.</p>
      </main>
    );
  }

  const next = form && clean(form);
  const before = saved && toForm(saved);
  const changes =
    next && before
      ? (Object.keys(LABELS) as (keyof Form)[]).filter((k) => next[k] !== before[k])
      : [];
  const newNumber = changes.includes("account_number") && !!next?.account_number;

  return (
    <main className="mx-auto max-w-xl px-4 py-10 sm:px-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-semibold text-gray-900 sm:text-3xl">
          Bank details
        </h1>
        <Link
          href="/admin/payments"
          className="shrink-0 text-sm font-semibold text-emerald-700 hover:underline"
        >
          Payments →
        </Link>
      </div>
      <p className="mt-1 text-sm text-gray-500">
        Customers are told to pay into this account. A save is live at once.
      </p>

      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {done && (
        <p role="status" className="mt-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          Saved. Customers see this now.
        </p>
      )}

      {form && saved && (
        <form onSubmit={review} className="mt-6 space-y-5 rounded-2xl border border-gray-200 p-5 sm:p-6">
          <label className="flex items-center justify-between gap-4">
            <span>
              <span className="block font-semibold text-gray-900">Bank transfer</span>
              <span className="block text-sm text-gray-500">
                {form.bank_enabled ? "Customers can pay by bank." : "Hidden. Customers can only pay with USDT."}
              </span>
            </span>
            <input
              type="checkbox"
              role="switch"
              checked={form.bank_enabled}
              onChange={(e) => edit({ bank_enabled: e.target.checked })}
              className="relative h-7 w-12 shrink-0 cursor-pointer appearance-none rounded-full bg-gray-300 transition before:absolute before:left-1 before:top-1 before:h-5 before:w-5 before:rounded-full before:bg-white before:transition checked:bg-emerald-600 checked:before:translate-x-5"
            />
          </label>
          <label className="block text-sm font-medium text-gray-700">
            Bank
            <input
              value={form.bank_name}
              maxLength={80}
              onChange={(e) => edit({ bank_name: e.target.value })}
              className={inputClass}
            />
          </label>
          <label className="block text-sm font-medium text-gray-700">
            Account name
            <input
              value={form.account_name}
              maxLength={120}
              onChange={(e) => edit({ account_name: e.target.value })}
              className={inputClass}
            />
          </label>
          <label className="block text-sm font-medium text-gray-700">
            Account number
            <input
              value={form.account_number}
              inputMode="numeric"
              autoComplete="off"
              maxLength={14}
              onChange={(e) => edit({ account_number: e.target.value })}
              className={`${inputClass} tabular-nums`}
            />
          </label>
          <div className="flex items-center justify-between gap-4 border-t border-gray-100 pt-5">
            <p className="text-xs text-gray-500">
              Rate: {saved.currency} {Number(saved.usd_rate).toLocaleString("en-US")} to $1
              <br />
              Last changed:{" "}
              {saved.updated_at
                ? when(saved.updated_at)
                : "never"}
            </p>
            <button
              disabled={changes.length === 0}
              className="shrink-0 rounded-lg bg-emerald-600 px-5 py-2 font-semibold text-white disabled:opacity-40"
            >
              Review change
            </button>
          </div>
        </form>
      )}

      {saved && (
        <section className="mt-10">
          <h2 className="font-display text-lg font-semibold text-gray-900">Changes</h2>
          {historyErr && (
            <p className="mt-2 text-sm text-red-700">The list of changes could not be loaded.</p>
          )}
          {!historyErr && history?.length === 0 && (
            <p className="mt-2 text-sm text-gray-500">No changes yet.</p>
          )}
          {!historyErr && !!history?.length && (
            <ul className="mt-2 divide-y divide-gray-100">
              {history.map((c) => (
                <li key={c.id} className="py-4 text-sm">
                  <p className="text-xs text-gray-500">
                    {when(c.changed_at)} · {c.changed_by_email ?? "Directly in the database"}
                  </p>
                  {(Object.keys(HISTORY_LABELS) as (keyof typeof HISTORY_LABELS)[])
                    .filter((k) => c.old_values[k] !== c.new_values[k])
                    .map((k) => (
                      <p key={k} className="mt-1 break-words text-gray-900">
                        {HISTORY_LABELS[k]}:{" "}
                        <span className="text-gray-400 line-through">{historyValue(c.old_values[k])}</span>{" "}
                        <span className="font-semibold">{historyValue(c.new_values[k])}</span>
                      </p>
                    ))}
                  {!c.alert_delivered && (
                    <p className="mt-1 text-xs text-amber-700">Email alert not confirmed</p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {confirming && next && before && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-title"
        >
          <div className="max-h-full w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6">
            <h2 id="confirm-title" className="font-display text-lg font-semibold text-gray-900">
              Change this for all customers?
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              {changes.map((k) => (
                <div key={k}>
                  <dt className="text-gray-500">{LABELS[k]}</dt>
                  <dd className="break-words text-gray-900">
                    <span className="text-gray-400 line-through">{show(k, before)}</span>{" "}
                    <span className="font-semibold">{show(k, next)}</span>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-sm text-gray-600">
              Someone already on the payment page may still see the old details.
            </p>
            {newNumber && (
              <label className="mt-4 block text-sm font-medium text-gray-700">
                Type the new account number again
                <input
                  autoFocus
                  value={repeat}
                  inputMode="numeric"
                  autoComplete="off"
                  onPaste={(e) => e.preventDefault()}
                  onChange={(e) => setRepeat(e.target.value)}
                  className={`${inputClass} tabular-nums`}
                />
              </label>
            )}
            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setConfirming(false)}
                disabled={busy}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={save}
                disabled={busy || (newNumber && repeat.replace(/\s/g, "") !== next.account_number)}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
              >
                {busy ? "Saving…" : "Save for customers"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
