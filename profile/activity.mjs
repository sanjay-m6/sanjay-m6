import { existsSync, readFileSync } from "node:fs";
import { username } from "./settings.mjs";
const file = "profile/data/github.json";
const cached = existsSync(file) ? JSON.parse(readFileSync(file)) : null;
export const sample = cached?.username !== username;
function example() {
  const weeks = [];
  let totalContributions = 0;
  for (let i = 0; i < 365; i++) {
    const date = new Date(Date.UTC(2025, 0, i + 1)),
      weekday = date.getUTCDay();
    if (!weekday || !i) weeks.push({ contributionDays: [] });
    const contributionCount =
      (i > 150 && i < 175) ||
      i > 358 ||
      Math.sin(i * 23) + Math.cos(i * 0.15) > -0.3
        ? 1 + ((i * 47) % 13)
        : 0;
    totalContributions += contributionCount;
    weeks
      .at(-1)
      .contributionDays.push({
        weekday,
        date: date.toISOString().slice(0, 10),
        contributionCount,
      });
  }
  return {
    calendar: { weeks, totalContributions },
    commits: 846,
    prs: 73,
    issues: 24,
    stars: 137,
    repos: 32,
    languages: { TypeScript: 41, Rust: 23, Python: 18, JavaScript: 12, CSS: 6 },
  };
}
export const data = sample ? example() : cached;
export function distribution(map) {
  const all = Object.entries(map)
    .filter((x) => x[1] > 0)
    .sort((a, b) => b[1] - a[1]);
  const sum = all.reduce((n, x) => n + x[1], 0);
  if (!sum) return [];
  const list = all.slice(0, all.length > 5 ? 4 : 5);
  if (all.length > 5)
    list.push(["Other", all.slice(4).reduce((n, x) => n + x[1], 0)]);
  const parts = list.map(([name, n]) => ({
    name,
    pct: Math.floor((100 * n) / sum),
    rem: (100 * n) % sum,
  }));
  const left = 100 - parts.reduce((n, x) => n + x.pct, 0);
  for (const p of [...parts].sort((a, b) => b.rem - a.rem).slice(0, left))
    p.pct++;
  return parts.filter((x) => x.pct);
}
export function streaks(days) {
  let best = [],
    current = [];
  days.forEach((d, i) => {
    if (d.contributionCount) {
      current.push(d);
      if (current.length > best.length) best = current.slice();
    } else if (i !== days.length - 1) current = [];
  });
  return { best, current };
}
