// "2024-01" -> "Jan 2024"; "2020" or anything else is shown as stored.
export const formatMonth = (value: string) => {
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) return value;
  return new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1)).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
};

export const isPresent = (value: string) => value.trim().toLowerCase() === "present";

export const isHttpUrl = (value: string) => /^https?:\/\//i.test(value.trim());

// Newest first: ongoing entries, then by end date, then by start date.
// Dates are "YYYY" or "YYYY-MM", which sort correctly as strings.
export const byNewest = <T extends { from: string; to: string }>(a: T, b: T) => {
  const endA = isPresent(a.to) ? "9999" : a.to;
  const endB = isPresent(b.to) ? "9999" : b.to;
  return endB.localeCompare(endA) || b.from.localeCompare(a.from);
};
