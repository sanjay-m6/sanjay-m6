import { mkdir, writeFile, rename } from "node:fs/promises";
import { username } from "./settings.mjs";
const token = process.env.GITHUB_TOKEN;
if (!token) {
  console.log(
    "No GITHUB_TOKEN. Keeping cached data, or rendering labeled samples.",
  );
  process.exit(0);
}
async function query(fields, variables = {}, args = "") {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query:
        "query($login:String!" + args + "){user(login:$login){" + fields + "}}",
      variables: { login: username, ...variables },
    }),
    signal: AbortSignal.timeout(60000),
  });
  if (!res.ok) throw Error("GitHub HTTP " + res.status);
  const { data, errors } = await res.json();
  if (errors?.length || !data?.user)
    throw Error(JSON.stringify(errors || "Unknown user"));
  return data.user;
}
const { followers, contributionsCollection: c } = await query(`
  followers{totalCount}
  contributionsCollection{
    totalCommitContributions totalPullRequestContributions totalIssueContributions
    contributionCalendar{totalContributions weeks{contributionDays{date weekday contributionCount contributionLevel}}}
  }`);
const data = {
  username,
  followers: followers.totalCount,
  commits: c.totalCommitContributions,
  prs: c.totalPullRequestContributions,
  issues: c.totalIssueContributions,
  calendar: c.contributionCalendar,
  stars: 0,
  repos: 0,
  languages: Object.create(null),
};
const lang =
  "languages(first:100,after:$after){edges{size node{name}} pageInfo{hasNextPage endCursor}}";
let cursor = null;
do {
  const { repositories: r } = await query(
    `repositories(first:50,after:$cursor,privacy:PUBLIC,ownerAffiliations:[OWNER]){
    nodes{name isFork stargazerCount ${lang}} pageInfo{hasNextPage endCursor}}`,
    { cursor, after: null },
    ", $cursor:String, $after:String",
  );
  for (const repo of r.nodes) {
    data.repos++;
    data.stars += repo.stargazerCount;
    if (repo.isFork) continue;
    let page = repo.languages;
    while (page) {
      for (const { size, node } of page.edges)
        data.languages[node.name] = (data.languages[node.name] || 0) + size;
      if (!page.pageInfo.hasNextPage) break;
      page = (
        await query(
          `repository(name:$repo){${lang}}`,
          { repo: repo.name, after: page.pageInfo.endCursor },
          ", $repo:String!, $after:String",
        )
      ).repository.languages;
    }
  }
  cursor = r.pageInfo.hasNextPage ? r.pageInfo.endCursor : null;
} while (cursor);
await mkdir("profile/data", { recursive: true });
await writeFile("profile/data/github.tmp", JSON.stringify(data, null, 2));
await rename("profile/data/github.tmp", "profile/data/github.json");
console.log("Updated GitHub data for " + username);
