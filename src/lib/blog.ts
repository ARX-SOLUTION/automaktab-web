import "server-only";

import { cache } from "react";

import { SUPPORTED_LOCALES, type Locale } from "@/i18n/config";

const API_BASE_URL = (
  process.env.CRM_API_BASE_URL || "https://api.automaktab.uz"
).replace(/\/$/, "");

export type BlogListItem = {
  id: string;
  slug: string;
  tags: string[];
  status: "draft" | "published";
  published_at: string | null;
  title_uz: string;
  title_ru: string;
  title_en: string;
  excerpt_uz: string;
  excerpt_ru: string;
  excerpt_en: string;
  cover_image_url: string | null;
  view_count: number;
};

export type BlogPost = BlogListItem & {
  body_uz: string;
  body_ru: string;
  body_en: string;
  created_at: string;
  updated_at: string;
};

type BlogCardFields = Pick<BlogListItem,
  | "id" | "slug" | "published_at"
  | "title_uz" | "title_ru" | "title_en"
  | "excerpt_uz" | "excerpt_ru" | "excerpt_en"
>;

// Unlike BlogPost, this snapshot deliberately carries no article bodies.
type BlogIndexPost = BlogCardFields & {
  status: "published";
  available_locales: Locale[];
};

type Envelope<T> = { success: true; data: T };
type ListPayload = {
  items: BlogListItem[];
  total: number;
  page: number;
  limit: number;
};

export async function getBlogPosts(): Promise<BlogPost[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/blog-posts?limit=100`, {
      next: { revalidate: 3600 },
    });
    if (!response.ok) return [];

    const envelope = (await response.json()) as Envelope<ListPayload>;
    const items = Array.isArray(envelope.data?.items) ? envelope.data.items.slice(0, 100) : [];
    const posts: BlogPost[] = [];
    // Bound detail fan-out to five requests; retain the existing 100-post list ceiling.
    for (let i = 0; i < items.length; i += 5) {
      const details = await Promise.all(items.slice(i, i + 5).map((item) => getBlogPost(item.slug)));
      posts.push(...details.filter((post): post is BlogPost => !!post && availableBlogLocales(post).length > 0));
    }
    return posts;
  } catch {
    return [];
  }
}

export async function getBlogPost(slug: string): Promise<BlogPost | null> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/blog-posts/${encodeURIComponent(slug)}`,
      { next: { revalidate: 3600 } },
    );
    if (!response.ok) return null;

    const envelope = (await response.json()) as Envelope<BlogPost>;
    return envelope.data ?? null;
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function validSlug(value: unknown): value is string {
  if (typeof value !== "string" || !value.trim()) return false;
  try {
    encodeURIComponent(value);
    return true;
  } catch {
    return false;
  }
}

function readIndexPost(value: unknown, locales: Locale[]): BlogIndexPost | null {
  if (!isRecord(value)) return null;
  const { id, slug, status, published_at, title_uz, title_ru, title_en,
    excerpt_uz, excerpt_ru, excerpt_en } = value;
  if (
    typeof id !== "string" || !id.trim() || !validSlug(slug) || status !== "published" ||
    !(published_at === null || (typeof published_at === "string" &&
      Number.isFinite(Date.parse(published_at)))) ||
    typeof title_uz !== "string" || typeof title_ru !== "string" || typeof title_en !== "string" ||
    typeof excerpt_uz !== "string" || typeof excerpt_ru !== "string" || typeof excerpt_en !== "string"
  ) return null;

  const post: BlogIndexPost = { id, slug, status, published_at, title_uz, title_ru, title_en,
    excerpt_uz, excerpt_ru, excerpt_en, available_locales: locales };
  return locales.every(locale => localizeBlogPost(post, locale).title.trim())
    ? post : null;
}

function readSnapshotLocales(value: unknown): Locale[] | null {
  if (!Array.isArray(value)) return null;
  const locales = SUPPORTED_LOCALES.filter(locale => value.includes(locale));
  // Reject unknown, repeated, and out-of-order metadata rather than guessing.
  return locales.length === value.length && locales.every((locale, index) => locale === value[index])
    ? locales : null;
}

async function getIndexPost(item: unknown): Promise<BlogIndexPost | null> {
  if (!isRecord(item) || !validSlug(item.slug)) return null;
  const locales = readSnapshotLocales(item.available_locales);
  if (locales !== null) {
    if (locales.length === 0 && item.status === "published") return null;
    const snapshot = readIndexPost(item, locales);
    if (snapshot) return snapshot;
  }

  // Old servers or malformed rows still use the strict public detail endpoint.
  // Use the freshly fetched card fields, not possibly stale list fields.
  try {
    const detail = await getBlogPost(item.slug);
    return detail ? readIndexPost(detail, availableBlogLocales(detail)) : null;
  } catch {
    return null;
  }
}

// Only blog index cards and their index/noindex metadata consume this helper.
// React gives both consumers the same per-render snapshot; ISR remains one hour.
export const getBlogIndexPosts = cache(async (): Promise<BlogIndexPost[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/blog-posts?limit=100`, {
      next: { revalidate: 3600 },
    });
    if (!response.ok) return [];

    const envelope = (await response.json()) as Envelope<{ items: unknown[] }>;
    const items = envelope.success === true && Array.isArray(envelope.data?.items)
      ? envelope.data.items.slice(0, 100) : [];
    const posts: BlogIndexPost[] = [];
    for (let i = 0; i < items.length; i += 5) {
      const cards = await Promise.all(items.slice(i, i + 5).map(getIndexPost));
      posts.push(...cards.filter((card): card is BlogIndexPost => !!card && card.available_locales.length > 0));
    }
    return posts;
  } catch {
    return [];
  }
});

export function localizeBlogPost(
  post: BlogCardFields,
  locale: Locale,
) {
  if (locale === "ru") {
    return {
      title: post.title_ru,
      excerpt: post.excerpt_ru,
    };
  }

  if (locale === "en") {
    return {
      title: post.title_en,
      excerpt: post.excerpt_en,
    };
  }

  return {
    title: post.title_uz,
    excerpt: post.excerpt_uz,
  };
}

export function localizeBlogBody(post: BlogPost, locale: Locale) {
  if (locale === "ru") return post.body_ru;
  if (locale === "en") return post.body_en;
  return post.body_uz;
}

export function estimateReadingMinutes(markdown: string): number {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 190));
}

export function availableBlogLocales(post: BlogPost): Locale[] {
  return post.status === "published" ? SUPPORTED_LOCALES.filter((locale) =>
    !!localizeBlogPost(post, locale).title?.trim() && !!localizeBlogBody(post, locale)?.trim()
  ) : [];
}

export function blogAlternates(post: BlogPost, locale: Locale) {
  const locales = availableBlogLocales(post);
  const path = `/blog/${encodeURIComponent(post.slug)}`;
  const url = (language: Locale) => `https://automaktab.uz${language === "uz" ? "" : `/${language}`}${path}`;
  return { canonical: url(locale), languages: {
    ...Object.fromEntries(locales.map((language) => [language, url(language)])),
    ...(locales.length ? { "x-default": url(locales[0]) } : {}),
  } };
}
