'use client';

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";

import { useAuth } from "@/components/AuthProvider";
import { ThemeToggle } from "@/components/ThemeToggle";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, loading } = useAuth();
  const [formState, setFormState] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!formState.email || !formState.password) {
      setError("Email and password are required.");
      return;
    }
    setSubmitting(true);
    try {
      await login(formState.email, formState.password);
      const next = searchParams.get("next") || "/dashboard";
      router.replace(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[var(--background)] px-6 py-12 text-[var(--foreground)]">
      <div className="mx-auto w-full max-w-md space-y-6 rounded-3xl border border-border/60 bg-[color-mix(in_srgb,var(--background)_96%,transparent)] p-10 shadow-[0_20px_60px_rgba(15,23,42,0.15)]">
        <div className="flex items-center justify-between text-sm text-[var(--muted)]">
          <span>Welcome back</span>
          <ThemeToggle />
        </div>
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-semibold">Log in to Publish</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Sign in to manage your posts and profile.
          </p>
        </div>
        <form className="space-y-6" onSubmit={handleSubmit}>
          <label className="flex flex-col gap-2 text-sm">
            Email
            <input
              type="email"
              name="email"
              required
              autoComplete="email"
              className="rounded-2xl border border-border bg-transparent px-4 py-3 text-[var(--foreground)] placeholder-[var(--muted)] focus:border-accent focus:outline-none"
              placeholder="you@example.com"
              value={formState.email}
              onChange={(event) =>
                setFormState((prev) => ({ ...prev, email: event.target.value }))
              }
            />
          </label>
          <label className="flex flex-col gap-2 text-sm">
            Password
            <div className="flex items-center rounded-2xl border border-border bg-transparent px-4">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                required
                autoComplete="current-password"
                className="w-full bg-transparent py-3 text-[var(--foreground)] placeholder-[var(--muted)] focus:outline-none"
                placeholder="••••••••"
                value={formState.password}
                onChange={(event) =>
                  setFormState((prev) => ({
                    ...prev,
                    password: event.target.value,
                  }))
                }
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="text-xs text-[var(--muted)]"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </label>
          {error && (
            <p className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500">
              {error}
            </p>
          )}
          <button
            type="submit"
            className="w-full rounded-2xl bg-accent px-4 py-3 font-semibold text-[color-mix(in_srgb,var(--background)_90%,black)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={submitting || loading}
          >
            {submitting || loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-[var(--muted)]">
          No account yet?{" "}
          <Link href="/register" className="underline">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-6 text-center text-[var(--muted)]">Loading…</div>}>
      <LoginContent />
    </Suspense>
  );
}
