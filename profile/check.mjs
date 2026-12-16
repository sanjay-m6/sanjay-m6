import { SaxesParser } from "saxes";
import { readFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
import { distribution, streaks, sample } from "./activity.mjs";
import { config } from "./settings.mjs";
const md = readFileSync("README.md", "utf8");
const files = readdirSync("profile/cards").filter((f) => f.endsWith(".svg"));
assert.equal(files.length, 32);
assert.equal(md.match(/<picture>/g)?.length, 16);
assert.equal(
  md.match(/<a href=/g)?.length,
  4 + Object.values(config.links).filter(Boolean).length,
);
assert.equal(md.match(/alt="[^"]+"/g)?.length, 16);
for (const file of files) {
  const svg = readFileSync("profile/cards/" + file, "utf8");
  const parser = new SaxesParser({ xmlns: true });
  let root;
  parser.on("opentag", (tag) => {
    root ??= tag;
    assert.ok(!["script", "image", "foreignObject", "a"].includes(tag.local));
    assert.ok(
      !Object.keys(tag.attributes).some(
        (k) => k.startsWith("on") || k.endsWith("href"),
      ),
    );
  });
  parser.write(svg).close();
  assert.equal(root.local, "svg");
  assert.equal(root.uri, "http://www.w3.org/2000/svg");
  assert.ok(md.includes("profile/cards/" + file));
  assert.match(svg, /data:font\/woff2;base64,d09GMg/);
  assert.match(svg, /prefers-reduced-motion:no-preference/);
  assert.match(svg, /@keyframes/);
  assert.doesNotMatch(svg, /NaN|undefined|Infinitypx|:hover/);
  assert.equal(
    svg.includes("Sample data"),
    sample && /^(stats|languages|streak)-/.test(file),
  );
}
for (const m of [
  { a: 1, b: 1, c: 1 },
  { a: 980, b: 4, c: 7, d: 1, e: 10, f: 8 },
]) {
  assert.equal(
    distribution(m).reduce((s, p) => s + p.pct, 0),
    100,
  );
}
const runs = streaks(
  [1, 1, 2, 0, 1, 0].map((contributionCount) => ({ contributionCount })),
);
assert.equal(runs.best.length, 3);
assert.equal(runs.current.length, 1);
assert.deepEqual(distribution({}), []);
console.log(
  "Validated 32 SVGs, README references, sample labels, rounding and streaks.",
);
