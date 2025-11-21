'use client';

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";

import { useAuth } from "@/components/AuthProvider";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Post, api } from "@/lib/api";

type PostFormState = {
  id: number | null;
  title: string;
  content: string;
  is_private: boolean;
};

const defaultForm: PostFormState = {
  id: null,
  title: "",
  content: "",
  is_private: false,
};

export default function DashboardPage() {
  const { profile, user, token, refreshProfile, logout } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "starred">("newest");
  const [form, setForm] = useState<PostFormState>(defaultForm);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [savingPost, setSavingPost] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [profileForm, setProfileForm] = useState({ full_name: "", bio: "" });

  useEffect(() => {
    if (profile) {
      setProfileForm({
        full_name: profile.user.full_name,
        bio: profile.user.bio ?? "",
      });
    }
  }, [profile]);

  const fetchPosts = useCallback(async () => {
    if (!token) return;
    setLoadingPosts(true);
    setError(null);
    try {
      const response = await api.fetchPosts(
        { search, visibility: "all" },
        token,
      );
      setPosts(response.items);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Failed to load posts.");
    } finally {
      setLoadingPosts(false);
    }
  }, [search, token]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handlePostSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!token) return;
    if (!form.title.trim() || !form.content.trim()) {
      setError("Title and content are required.");
      return;
    }
    setSavingPost(true);
    try {
      if (form.id) {
        await api.updatePost(token, form.id, {
          title: form.title,
          content: form.content,
          is_private: form.is_private,
        });
      } else {
        await api.createPost(token, {
          title: form.title,
          content: form.content,
          is_private: form.is_private,
        });
      }
      setForm({ ...defaultForm });
      await fetchPosts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save post.");
    } finally {
      setSavingPost(false);
    }
  };

  const handleEdit = (post: Post) => {
    setForm({
      id: post.id,
      title: post.title,
      content: post.content,
      is_private: post.is_private,
    });
  };

  const handleDelete = async (postId: number) => {
    if (!token) return;
    if (!window.confirm("Delete this post?")) return;
    try {
      await api.deletePost(token, postId);
      await fetchPosts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete post.");
    }
  };

  const toggleStar = async (post: Post) => {
    if (!token) return;
    try {
      if (post.is_starred) {
        await api.unstarPost(token, post.id);
      } else {
        await api.starPost(token, post.id);
      }
      await fetchPosts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update star.");
    }
  };

  const handleProfileUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token) return;
    try {
      await api.updateProfile(token, {
        full_name: profileForm.full_name,
        bio: profileForm.bio,
      });
      await refreshProfile();
      setProfileMessage("Profile updated.");
      setTimeout(() => setProfileMessage(null), 3000);
    } catch (err) {
      setProfileMessage(
        err instanceof Error ? err.message : "Unable to update profile.",
      );
    }
  };

  const sortedPosts = useMemo(() => {
    const list = [...posts];
    if (sortBy === "starred") {
      return list.sort((a, b) => b.star_count - a.star_count);
    }
    return list.sort((a, b) => {
      const aTime = new Date(a.created_at).getTime();
      const bTime = new Date(b.created_at).getTime();
      return sortBy === "newest" ? bTime - aTime : aTime - bTime;
    });
  }, [posts, sortBy]);

  const myPosts = useMemo(
    () => sortedPosts.filter((post) => post.owner_id === user?.id),
    [sortedPosts, user?.id],
  );
  const starredPosts = useMemo(
    () => sortedPosts.filter((post) => post.is_starred),
    [sortedPosts],
  );
  const publicPosts = useMemo(
    () => sortedPosts.filter((post) => !post.is_private),
    [sortedPosts],
  );

  const [activeTab, setActiveTab] = useState<"mine" | "starred" | "public">("mine");
  const tabEmptyText = {
    mine: "You haven't posted yet.",
    starred: "You haven't starred anything yet.",
    public: "No public posts available.",
  };
  const activePosts = activeTab === "mine" ? myPosts : activeTab === "starred" ? starredPosts : publicPosts;

  const myPostsCount = myPosts.length;
  const starredCount = starredPosts.length;

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
        <header className="border-b border-border bg-[color-mix(in_srgb,var(--background)_92%,transparent)]">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-5">
            <div>
              <p className="text-sm text-[var(--muted)]">Workspace</p>
              <p className="text-2xl font-semibold">Publish Dashboard</p>
            </div>
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <button
                className="rounded-full border border-border px-4 py-2 text-sm font-medium transition hover:border-accent hover:text-accent"
                onClick={logout}
              >
                Logout
              </button>
            </div>
          </div>
        </header>
        <main className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-10">
          <section className="grid gap-6 lg:grid-cols-3">
            <div className="card space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[var(--muted)]">Signed in as</p>
                  <p className="text-xl font-semibold">{user?.full_name}</p>
                </div>
                <span className="rounded-full border border-border px-3 py-1 text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
                  Member
                </span>
              </div>
              <p className="text-sm text-[var(--muted)]">
                Member since{" "}
                {profile
                  ? new Date(profile.user.created_at).toLocaleDateString()
                  : "—"}
              </p>
              <p className="text-sm text-[var(--muted)]">{profile?.user.bio}</p>
              <div className="grid grid-cols-2 gap-4 pt-4 text-sm">
                <div>
                  <p className="text-[var(--muted)]">My posts</p>
                  <p className="text-2xl font-semibold">{myPostsCount}</p>
                </div>
                <div>
                  <p className="text-[var(--muted)]">Starred</p>
                  <p className="text-2xl font-semibold">{starredCount}</p>
                </div>
              </div>
            </div>
            <form className="card space-y-4 lg:col-span-2" onSubmit={handleProfileUpdate}>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Profile settings</h2>
                {profileMessage && (
                  <span className="text-sm text-green-500">{profileMessage}</span>
                )}
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <label className="flex flex-col gap-2 text-sm">
                  Full name
                  <input
                    type="text"
                    value={profileForm.full_name}
                    onChange={(event) =>
                      setProfileForm((prev) => ({
                        ...prev,
                        full_name: event.target.value,
                      }))
                    }
                    className="rounded-2xl border border-border bg-transparent px-4 py-3"
                    required
                  />
                </label>
                <label className="flex flex-col gap-2 text-sm md:col-span-2">
                  Bio
                  <textarea
                    rows={3}
                    value={profileForm.bio}
                    onChange={(event) =>
                      setProfileForm((prev) => ({
                        ...prev,
                        bio: event.target.value,
                      }))
                    }
                    className="rounded-2xl border border-border bg-transparent px-4 py-3"
                  />
                </label>
              </div>
              <button
                type="submit"
                className="rounded-full bg-accent px-5 py-2 text-sm font-semibold"
              >
                Save changes
              </button>
            </form>
          </section>

        <section className="card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">Feed controls</h2>
            <button
              type="button"
              onClick={fetchPosts}
              className="rounded-full border border-border px-3 py-1 text-sm text-[var(--muted)] transition hover:border-accent hover:text-accent"
            >
              Refresh
            </button>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            <input
              type="search"
              placeholder="Search posts..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="rounded-full border border-border bg-transparent px-4 py-2 text-sm"
            />
            <select
              value={sortBy}
              onChange={(event) =>
                setSortBy(event.target.value as "newest" | "oldest" | "starred")
              }
              className="rounded-full border border-border bg-transparent px-4 py-2 text-sm"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="starred">Most starred</option>
            </select>
            <p className="rounded-full border border-dashed border-border px-4 py-2 text-center text-xs text-[var(--muted)]">
              Showing {sortedPosts.length} posts
            </p>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.1fr_1.2fr]">
            <form className="card space-y-4" onSubmit={handlePostSubmit}>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">
                  {form.id ? "Update post" : "Create a post"}
                </h2>
                {form.id && (
                  <button
                    type="button"
                    onClick={() => setForm({ ...defaultForm })}
                    className="text-sm text-[var(--muted)] underline"
                  >
                    Cancel edit
                  </button>
                )}
              </div>
              <label className="flex flex-col gap-2 text-sm">
                Title
                <input
                  type="text"
                  value={form.title}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, title: event.target.value }))
                  }
                  className="rounded-2xl border border-border bg-transparent px-4 py-3"
                  required
                />
              </label>
              <label className="flex flex-col gap-2 text-sm">
                Content
                <textarea
                  rows={5}
                  value={form.content}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, content: event.target.value }))
                  }
                  className="rounded-2xl border border-border bg-transparent px-4 py-3"
                  required
                />
              </label>
              <label className="flex items-center gap-2 text-sm text-[var(--muted)]">
                <input
                  type="checkbox"
                  checked={form.is_private}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      is_private: event.target.checked,
                    }))
                  }
                />
                Private post
              </label>
              {error && (
                <p className="rounded-2xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                  {error}
                </p>
              )}
              <button
                type="submit"
                className="w-full rounded-full bg-accent px-4 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
                disabled={savingPost}
              >
                {savingPost ? "Saving..." : form.id ? "Save post" : "Publish post"}
              </button>
            </form>

            <div className="card space-y-4">
              <div className="flex flex-wrap gap-3 text-sm">
                <button
                  type="button"
                  onClick={() => setActiveTab("mine")}
                  className={`rounded-full px-4 py-2 ${
                    activeTab === "mine"
                      ? "bg-accent text-[var(--background)]"
                      : "border border-border text-[var(--muted)]"
                  }`}
                >
                  My posts ({myPosts.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("starred")}
                  className={`rounded-full px-4 py-2 ${
                    activeTab === "starred"
                      ? "bg-accent text-[var(--background)]"
                      : "border border-border text-[var(--muted)]"
                  }`}
                >
                  Starred ({starredPosts.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("public")}
                  className={`rounded-full px-4 py-2 ${
                    activeTab === "public"
                      ? "bg-accent text-[var(--background)]"
                      : "border border-border text-[var(--muted)]"
                  }`}
                >
                  Public ({publicPosts.length})
                </button>
              </div>
              <div className="space-y-3">
                {loadingPosts && (
                  <p className="text-sm text-[var(--muted)]">Loading posts…</p>
                )}
                {!loadingPosts && activePosts.length === 0 && (
                  <p className="text-sm text-[var(--muted)]">
                    {tabEmptyText[activeTab]}
                  </p>
                )}
                {activePosts.map((post) => (
                  <article
                    key={`${activeTab}-${post.id}`}
                    className="rounded-2xl border border-border px-4 py-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
                      <span>{post.is_private ? "Private" : "Public"}</span>
                      <span>{new Date(post.created_at).toLocaleString()}</span>
                    </div>
                    <div className="mt-2 flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-semibold">{post.title}</h3>
                        <p className="mt-2 whitespace-pre-line text-sm text-[var(--muted)]">
                          {post.content}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleStar(post)}
                        className={`rounded-full border px-3 py-1 text-sm ${
                          post.is_starred
                            ? "border-accent text-accent"
                            : "border-border text-[var(--muted)]"
                        }`}
                      >
                        ★ {post.star_count}
                      </button>
                    </div>
                    {post.owner_id === user?.id && (
                      <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-[var(--muted)]">
                        <button
                          className="rounded-full border border-border px-3 py-1"
                          onClick={() => handleEdit(post)}
                        >
                          Edit
                        </button>
                        <button
                          className="rounded-full border border-red-500/40 px-3 py-1 text-red-300"
                          onClick={() => handleDelete(post.id)}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </div>
          </section>
        </main>
      </div>
    </ProtectedRoute>
  );
}
