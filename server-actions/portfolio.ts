"use server";

import { updateTag } from "next/cache";

import { portfolioTag } from "@/lib/portfolio";

// Expires the cached public portfolio so the next visit to "/" shows the
// latest saved content. Called after every successful save in /manage.
export async function refreshPortfolio(userId: number) {
  if (!Number.isInteger(userId) || userId < 1) return;
  updateTag(portfolioTag(userId));
}
