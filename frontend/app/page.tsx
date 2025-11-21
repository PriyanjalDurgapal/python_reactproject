import Link from "next/link";
import { PenSquare, Shield, Star, Zap } from "lucide-react";

import { ThemeToggle } from "@/components/ThemeToggle";
import type { PostListResponse } from "@/lib/api";
import { API_BASE_URL } from "@/lib/config";

async function fetchPublicPosts(): Promise<PostListResponse["items"]> {
  try {
    const res = await fetch(`${API_BASE_URL}/posts?visibility=public`, {
      next: { revalidate: 30 },
    });
    if (!res.ok) return [];
    const data = (await res.json()) as PostListResponse;
    return data.items.sort((a, b) => b.star_count - a.star_count).slice(0, 3);
  } catch {
    return [];
  }
}

const demoBlips = [
  {
    handle: "@justina",
    text: "Cold brew thoughts > morning meetings.",
    time: "2m ago",
  },
  {
    handle: "@noah",
    text: "Scheduling hot takes every hour. Balance restored.",
    time: "15m ago",
  },
  {
    handle: "@megan",
    text: "Pinned: weekend meme ideas. Keeping private until it's gold.",
    time: "1h ago",
  },
];

export default async function Home() {
  const posts = await fetchPublicPosts();

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <header className="border-b border-border/60">
        <div className="flex w-full items-center justify-between px-6 py-4 text-sm">
          <Link href="/" className="flex items-baseline gap-2">
            <span className="text-base font-semibold tracking-tight">Publish</span>
            <span className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
              Everyday notes
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              href="/login"
              className="rounded-full border border-border px-4 py-2 transition hover:border-accent hover:text-accent"
            >
              Sign in
            </Link>
            <Link href="/register" className="rounded-full bg-accent px-4 py-2 font-medium">
              Join free
            </Link>
          </div>
        </div>
      </header>

      <main className="flex w-full flex-col gap-12 px-6 py-12">
        <section className="grid w-full gap-6 rounded-3xl border border-border bg-[color-mix(in_srgb,var(--background)_96%,transparent)] p-6 md:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-5">
            <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">Minimal feed</p>
            <h1 className="text-4xl font-semibold leading-snug">
              A distraction-free space for public notes and private drafts.
            </h1>
            <p className="text-base text-[var(--muted)]">
              Publish feels like a quieter timeline. Share short updates with friends, keep work-in-progress
              thoughts private, and star posts worth revisiting.
            </p>
            <div className="flex flex-wrap gap-3 text-sm">
              <Link href="/register" className="rounded-full bg-accent px-5 py-2 font-medium">
                Create account
              </Link>
              <Link
                href="/dashboard"
                className="rounded-full border border-border px-5 py-2 text-[var(--muted)] transition hover:border-accent hover:text-accent"
              >
                Try the dashboard
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { label: "People writing", value: "8,900+" },
                { label: "Posts per day", value: "15,000+" },
                { label: "Posts kept private", value: "42%" },
              ].map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-border px-4 py-4 text-sm">
                  <p className="text-lg font-semibold">{stat.value}</p>
                  <p className="text-[var(--muted)]">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-border bg-[color-mix(in_srgb,var(--background)_90%,transparent)] p-5 text-sm">
            <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">Sample timeline</p>
            <div className="mt-4 space-y-3">
              {demoBlips.map((blip) => (
                <div key={blip.handle} className="rounded-xl border border-border/80 px-3 py-3">
                  <div className="flex items-center justify-between text-xs text-[var(--muted)]">
                    <span>{blip.handle}</span>
                    <span>{blip.time}</span>
                  </div>
                  <p className="mt-2 text-[var(--foreground)]">{blip.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="grid w-full gap-4 sm:grid-cols-2">
          {[
            {
              icon: <PenSquare className="h-4 w-4 text-accent" />,
              title: "Write fast",
              copy: "Plain-text composer with auto-save and edit history.",
            },
            {
              icon: <Shield className="h-4 w-4 text-accent" />,
              title: "Toggle privacy",
              copy: "Flip posts between private and public without leaving the page.",
            },
            {
              icon: <Star className="h-4 w-4 text-accent" />,
              title: "Star favorites",
              copy: "Build a list of posts you want to revisit, from anyone on Publish.",
            },
            {
              icon: <Zap className="h-4 w-4 text-accent" />,
              title: "Search + filters",
              copy: "Filter by visibility, your own posts, or starred entries instantly.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-border bg-[color-mix(in_srgb,var(--background)_97%,transparent)] px-4 py-4 text-sm"
            >
              <div className="flex items-center gap-2 font-medium">
                {item.icon}
                {item.title}
              </div>
              <p className="mt-2 text-[var(--muted)]">{item.copy}</p>
            </div>
          ))}
        </section>

        <section className="w-full rounded-3xl border border-border p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">Open feed</p>
              <h2 className="mt-1 text-xl font-semibold">Recent public posts</h2>
            </div>
            <Link href="/dashboard" className="text-sm text-[var(--muted)] underline">
              View all
            </Link>
          </div>
          <div className="mt-4 space-y-4 text-sm">
            {posts.length === 0 && (
              <p className="rounded-2xl border border-dashed border-border px-4 py-6 text-[var(--muted)]">
                No public posts yet. Sign in and post something small.
              </p>
            )}
            {posts.map((post) => (
              <article key={post.id} className="rounded-2xl border border-border px-4 py-4">
                <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
                  <span>{post.owner.full_name}</span>
                  <span>{new Date(post.created_at).toLocaleDateString()}</span>
                </div>
                <h3 className="mt-2 text-lg font-semibold">{post.title}</h3>
                <p className="mt-1 line-clamp-3 text-[var(--muted)]">{post.content}</p>
                <p className="mt-2 text-xs text-[var(--muted)]">★ {post.star_count} stars</p>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
