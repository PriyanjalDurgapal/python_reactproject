'use client';

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

import { useAuth } from "@/components/AuthProvider";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function RegisterPage() {
  const router = useRouter();
  const { register, loading } = useAuth();
  const [formState, setFormState] = useState({
    full_name: "",
    email: "",
    password: "",
    bio: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    if (formState.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setSubmitting(true);
    try {
      await register(formState);
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign up.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[var(--background)] px-6 py-12 text-[var(--foreground)]">
      <div className="mx-auto w-full max-w-xl space-y-6 rounded-3xl border border-border/60 bg-[color-mix(in_srgb,var(--background)_96%,transparent)] p-10 shadow-[0_20px_60px_rgba(15,23,42,0.15)]">
        <div className="flex items-center justify-between text-sm text-[var(--muted)]">
          <span>Create account</span>
          <ThemeToggle />
        </div>
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-semibold">Join Publish</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Start publishing public or private posts in seconds.
          </p>
        </div>
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="flex flex-col gap-2 text-sm">
              Full name
              <input
                type="text"
                name="full_name"
                required
                minLength={2}
                className="rounded-2xl border border-border bg-transparent px-4 py-3 text-[var(--foreground)] placeholder-[var(--muted)] focus:border-accent focus:outline-none"
                placeholder="Alex Rivera"
                value={formState.full_name}
                onChange={(event) =>
                  setFormState((prev) => ({
                    ...prev,
                    full_name: event.target.value,
                  }))
                }
              />
            </label>
            <label className="flex flex-col gap-2 text-sm">
              Email
              <input
                type="email"
                name="email"
                required
                className="rounded-2xl border border-border bg-transparent px-4 py-3 text-[var(--foreground)] placeholder-[var(--muted)] focus:border-accent focus:outline-none"
                placeholder="you@example.com"
                value={formState.email}
                onChange={(event) =>
                  setFormState((prev) => ({
                    ...prev,
                    email: event.target.value,
                  }))
                }
              />
            </label>
          </div>
          <label className="flex flex-col gap-2 text-sm">
            Password
            <div className="flex items-center rounded-2xl border border-border bg-transparent px-4">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                required
                minLength={6}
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
          <label className="flex flex-col gap-2 text-sm">
            Short bio
            <textarea
              name="bio"
              rows={3}
              className="rounded-2xl border border-border bg-transparent px-4 py-3 text-[var(--foreground)] placeholder-[var(--muted)] focus:border-accent focus:outline-none"
              placeholder="Tell people what you work on..."
              value={formState.bio}
              onChange={(event) =>
                setFormState((prev) => ({ ...prev, bio: event.target.value }))
              }
            />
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
            {submitting || loading ? "Creating..." : "Create account"}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-[var(--muted)]">
          Already have an account?{" "}
          <Link href="/login" className="underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
