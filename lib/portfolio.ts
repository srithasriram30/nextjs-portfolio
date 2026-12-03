import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "@supabase/supabase-js";

import type { IUser } from "@/interfaces";

// The public portfolio shown on "/".
export const PORTFOLIO_USER_ID = 1;

export const portfolioTag = (userId: number) => `portfolio-${userId}`;

export type Portfolio = Omit<IUser, "password" | "created_at">;

// Only what a visitor should see; never select("*") on the public page.
const PUBLIC_COLUMNS = "id, name, email, phone, intro, experiences, education, projects, courses, skills";

// jsonb columns can come back as objects, or as JSON strings when a row was
// imported as text, so accept both and fall back to an empty value.
const parseJson = <T>(value: unknown, fallback: T): T => {
  if (value == null || value === "") return fallback;
  if (typeof value !== "string") return value as T;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
};

const EMPTY_INTRO: IUser["intro"] = { title: "", caption: "", about: "", hero_image: "" };

/**
 * Reads one user's portfolio for public display. Cached across requests and
 * tagged per user; saves in /manage call refreshPortfolio() to expire it.
 * Returns null when the row doesn't exist or can't be read (e.g. RLS).
 */
export async function getPortfolio(userId: number): Promise<Portfolio | null> {
  "use cache";
  cacheTag(portfolioTag(userId));
  cacheLife("days");

  // A plain anon client: no cookies or session, so it can run inside "use cache".
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );

  const { data, error } = await supabase
    .from("portfolio_users")
    .select(PUBLIC_COLUMNS)
    .eq("id", userId)
    .maybeSingle();

  if (error || !data) {
    if (error) console.error(`getPortfolio(${userId}) failed:`, error.message);
    return null;
  }

  return {
    id: data.id,
    name: data.name ?? "",
    email: data.email ?? "",
    phone: data.phone ?? "",
    intro: { ...EMPTY_INTRO, ...parseJson<Partial<IUser["intro"]>>(data.intro, {}) },
    experiences: parseJson<IUser["experiences"]>(data.experiences, []),
    educations: parseJson<IUser["educations"]>(data.education, []),
    projects: parseJson<IUser["projects"]>(data.projects, []),
    courses: parseJson<IUser["courses"]>(data.courses, []),
    skills: parseJson<IUser["skills"]>(data.skills, []),
  };
}
