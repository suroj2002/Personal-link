"use client";

import { useActionState } from "react";
import Link from "next/link";
import { ArrowLeft, Lock } from "lucide-react";
import { loginAction } from "@/app/admin/actions";

export default function LoginForm({ passwordConfigured }: { passwordConfigured: boolean }) {
  const [state, formAction, pending] = useActionState(loginAction, null);

  return (
    <div className="flex min-h-dvh items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-3xl border border-border bg-card p-6 shadow-xl sm:p-8">
        <div className="mx-auto flex size-12 items-center justify-center rounded-2xl border border-border bg-background">
          <Lock className="size-5 text-foreground" aria-hidden="true" />
        </div>

        <h1 className="mt-4 text-center text-xl font-bold tracking-tight">Admin panelga kirish</h1>
        <p className="mt-1 text-center text-sm text-muted">
          Davom etish uchun <code className="rounded bg-background px-1.5 py-0.5 text-xs">ADMIN_PASSWORD</code> ni kiriting.
        </p>

        {!passwordConfigured && (
          <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-600 dark:text-amber-300">
            Loyihada <code className="font-semibold">.env.local</code> ichida{" "}
            <code className="font-semibold">ADMIN_PASSWORD</code> o&apos;rnatilmagan.
          </div>
        )}

        <form action={formAction} className="mt-6 space-y-4">
          <div>
            <label htmlFor="password" className="mb-1.5 block text-xs font-medium text-muted">
              Parol
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoFocus
              placeholder="••••••••"
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-sky-500"
            />
          </div>

          {state?.error && (
            <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
              {state.error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending || !passwordConfigured}
            className="w-full rounded-xl bg-foreground py-2.5 text-sm font-semibold text-background transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-50"
          >
            {pending ? "Tekshirilmoqda..." : "Kirish"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-muted transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Bosh sahifaga qaytish
          </Link>
        </div>
      </div>
    </div>
  );
}
