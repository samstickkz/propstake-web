"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/contexts/auth-context";

// Landing page for the emailed reset link. supabase-js reads the recovery
// session out of the URL, so a valid link arrives here with `user` set.

export default function ResetPasswordPage() {
  const { user, ready, updatePassword } = useAuth();
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (password !== confirm) {
      setErr("The passwords don't match.");
      return;
    }
    setBusy(true);
    const { error } = await updatePassword(password);
    setBusy(false);
    if (error) {
      setErr(error);
      return;
    }
    router.replace("/properties");
  };

  if (!ready) {
    return (
      <main className="mx-auto flex min-h-[70vh] max-w-md items-center px-4">
        <p className="text-sm text-gray-500">Checking your link…</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto flex min-h-[70vh] max-w-md items-center px-4">
        <div className="w-full rounded-2xl border border-gray-200 p-6">
          <h1 className="text-2xl font-bold text-gray-900">
            This link has expired
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Reset links work once and only for a short time.
          </p>
          <Link
            href="/forgot-password"
            className="mt-5 block w-full rounded-xl bg-emerald-600 py-3 text-center text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Send a new link
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md items-center px-4">
      <form
        onSubmit={submit}
        className="w-full rounded-2xl border border-gray-200 p-6"
      >
        <h1 className="text-2xl font-bold text-gray-900">
          Choose a new password
        </h1>
        <p className="mt-1 text-sm text-gray-500">For {user.email}</p>
        <div className="mt-5 space-y-3">
          <input
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            aria-label="New password"
            placeholder="New password (8+ characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm"
          />
          <input
            type="password"
            required
            autoComplete="new-password"
            aria-label="Confirm new password"
            placeholder="Confirm new password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm"
          />
          {err && (
            <p role="alert" className="text-sm text-red-600">
              {err}
            </p>
          )}
        </div>
        <button
          disabled={busy}
          className="mt-5 w-full rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          {busy ? "Saving…" : "Save password"}
        </button>
      </form>
    </main>
  );
}
