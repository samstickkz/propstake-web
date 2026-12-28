"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/contexts/auth-context";

export default function ForgotPasswordPage() {
  const { requestPasswordReset } = useAuth();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    const { error } = await requestPasswordReset(email);
    setBusy(false);
    if (error) {
      setErr(error);
      return;
    }
    setSent(true);
  };

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md items-center px-4">
      <form
        onSubmit={submit}
        className="w-full rounded-2xl border border-gray-200 p-6"
      >
        <Link
          href="/signin"
          className="text-sm text-gray-500 hover:text-gray-800"
        >
          ← Back to sign in
        </Link>
        <h1 className="mt-4 text-2xl font-bold text-gray-900">
          Reset your password
        </h1>
        {sent ? (
          <p role="status" className="mt-3 text-sm text-gray-600">
            If <strong>{email.trim()}</strong> has an account, a reset link is
            on its way. Check your spam folder if you don&apos;t see it.
          </p>
        ) : (
          <>
            <p className="mt-1 text-sm text-gray-500">
              Enter your email and we&apos;ll send you a reset link.
            </p>
            <input
              type="email"
              required
              autoComplete="email"
              aria-label="Email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-5 w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm"
            />
            {err && (
              <p role="alert" className="mt-3 text-sm text-red-600">
                {err}
              </p>
            )}
            <button
              disabled={busy}
              className="mt-5 w-full rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {busy ? "Sending…" : "Send reset link"}
            </button>
          </>
        )}
      </form>
    </main>
  );
}
