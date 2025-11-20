import { API_BASE_URL } from "./config";

export type ApiUser = {
  id: number;
  email: string;
  full_name: string;
  bio: string;
  created_at: string;
};

export type Profile = {
  user: ApiUser;
  starred_post_ids: number[];
};

export type Post = {
  id: number;
  title: string;
  content: string;
  is_private: boolean;
  owner_id: number;
  owner: {
    id: number;
    full_name: string;
    email: string;
  };
  star_count: number;
  created_at: string;
  updated_at: string | null;
  is_starred: boolean;
};

export type PostListResponse = {
  items: Post[];
  total: number;
};

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null,
): Promise<T> {
  const headers = new Headers({
    "Content-Type": "application/json",
  });
  if (options.headers) {
    const extra = new Headers(options.headers as HeadersInit);
    extra.forEach((value, key) => headers.set(key, value));
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  let data: unknown = {};
  if (res.status !== 204) {
    const text = await res.text();
    data = text ? JSON.parse(text) : {};
  }

  if (!res.ok) {
    const detail =
      typeof data === "object" && data !== null && "detail" in data
        ? (data as { detail?: unknown }).detail
        : null;
    const message =
      typeof detail === "string" ? detail : "Unexpected error occurred";
    throw new Error(typeof message === "string" ? message : "Request failed");
  }

  return data as T;
}

export const api = {
  async register(payload: {
    email: string;
    password: string;
    full_name: string;
    bio?: string;
  }) {
    return request<ApiUser>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async login(email: string, password: string) {
    const body = new URLSearchParams({
      username: email,
      password,
    });

    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body,
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(data?.detail ?? "Unable to login");
    }

    return data as { access_token: string; user: ApiUser };
  },

  async getProfile(token: string) {
    return request<Profile>("/profile/me", {}, token);
  },

  async updateProfile(token: string, payload: { full_name?: string; bio?: string }) {
    return request<Profile>(
      "/profile/me",
      { method: "PATCH", body: JSON.stringify(payload) },
      token,
    );
  },

  async fetchPosts(
    params: {
      search?: string;
      visibility?: "all" | "public" | "private" | "mine";
      starred_only?: boolean;
    },
    token?: string | null,
  ) {
    const qs = new URLSearchParams();
    if (params.search) qs.set("search", params.search);
    if (params.visibility) qs.set("visibility", params.visibility);
    if (params.starred_only) qs.set("starred_only", "true");

    const query = qs.toString();
    const suffix = query ? `?${query}` : "";
    return request<PostListResponse>(`/posts${suffix}`, {}, token);
  },

  async createPost(
    token: string,
    payload: { title: string; content: string; is_private: boolean },
  ) {
    return request<Post>(
      "/posts",
      { method: "POST", body: JSON.stringify(payload) },
      token,
    );
  },

  async updatePost(
    token: string,
    postId: number,
    payload: { title?: string; content?: string; is_private?: boolean },
  ) {
    return request<Post>(
      `/posts/${postId}`,
      { method: "PATCH", body: JSON.stringify(payload) },
      token,
    );
  },

  async deletePost(token: string, postId: number) {
    return request<void>(`/posts/${postId}`, { method: "DELETE" }, token);
  },

  async starPost(token: string, postId: number) {
    return request<{ post: Post; starred: boolean }>(
      `/posts/${postId}/star`,
      { method: "POST" },
      token,
    );
  },

  async unstarPost(token: string, postId: number) {
    return request<{ post: Post; starred: boolean }>(
      `/posts/${postId}/star`,
      { method: "DELETE" },
      token,
    );
  },
};
