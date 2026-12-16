# Square profile

Open preview.html directly or run the following in the extracted folder with Node.js 24.

```sh
npm ci
npm run fetch
npm run render
npm test
npm run preview
```

Open http://127.0.0.1:4173/ and use the theme jump link. Stop the server with Ctrl+C.
The standalone preview contains both themes and is ignored by Git.

## Personalize

Only edit profile/config.json. Empty links stay visible without a destination. Email uses mailto. Use a short Latin name (A–Z, 0–9, spaces or hyphens), four log entries, up to 16 tools, four projects and four contact labels. The log is editorial. Its hashes come from the text and its dates are literal. Update time-sensitive messages as needed.

Photo paths are relative to profile/. To use a new local photo, add it there, set file and set crop to [left, top, width, height] in pixels or null for center crop. Disable removePurple for photos without this avatar's purple backdrop. A white or transparent background works best.

## Data and publishing

The fetch step uses GITHUB_TOKEN from the environment. Keep tokens out of files. Without it the last successful local snapshot for this username is reused. Without a matching snapshot, examples appear with a Sample data label. Fetch errors fail the workflow before any files are committed.

Commit, PR and issue totals cover the contribution calendar period. Stars and repo counts cover owned public repositories. Language shares use bytes across owned public non-forks and largest-remainder rounding. Followers are stored in the cache. Streaks cover only the displayed calendar. A blank final day leaves yesterday's streak active. Ties highlight the first longest run.

Copy the source tree including .github into the root of sanjay-m6/sanjay-m6 after reviewing your existing README. Check the config and run the commands above. After your own push, GitHub Actions uses its built-in token and commits changed output. You can also choose Actions → Profile cards → Run workflow. Branch protection can prevent automated commits.

The included portrait comes from the public GitHub avatar for sanjay-m6. JetBrains Mono is embedded in subsets under the included OFL license. Logos come from Simple Icons or inline line drawings.
