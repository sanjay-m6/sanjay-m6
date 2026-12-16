import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import sharp from "sharp";
import subset from "subset-font";
import * as icons from "simple-icons";
import { config as c, username } from "./settings.mjs";
import { data as d, sample, distribution, streaks } from "./activity.mjs";
const font = readFileSync(
  "node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-600-normal.woff2",
);
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const hash = (s) => createHash("sha1").update(s).digest("hex").slice(0, 7);
const fmt = (n) => n.toLocaleString("en-US");
const photo = sharp("profile/" + c.photo.file).rotate();
if (c.photo.crop) {
  const [left, top, width, height] = c.photo.crop;
  photo.extract({ left, top, width, height });
}
const rgba = await photo.resize(40, 40).ensureAlpha().raw().toBuffer();
const palette = {
  light: "FBF3EC EAD3CC 1E0B0C 7A5E5A F1E2DD F7C6BF F08A80 E1141A 9A0B10",
  dark: "140A0B 2E1A1C FBF3EC A98F8B 24100F 5A0D12 9A1218 E1141A FF5A5E",
};
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 -";
const glyphs = [
  "0e11111f111111",
  "1e11111e11111e",
  "0f10101010100f",
  "1e11111111111e",
  "1f10101e10101f",
  "1f10101e101010",
  "0f10101311110f",
  "1111111f111111",
  "1f04040404041f",
  "0702020212120c",
  "11121418141211",
  "1010101010101f",
  "111b1515111111",
  "11191513111111",
  "0e11111111110e",
  "1e11111e101010",
  "0e11111115120d",
  "1e11111e141211",
  "0f10100e01011e",
  "1f040404040404",
  "1111111111110e",
  "11111111110a04",
  "1111111515150a",
  "11110a040a1111",
  "11110a04040404",
  "1f01020408101f",
  "0e11131519110e",
  "040c040404040e",
  "0e11010204081f",
  "1e01010e01011e",
  "02060a121f0202",
  "1f10101e01011e",
  "0e10101e11110e",
  "1f010204080808",
  "0e11110e11110e",
  "0e11110f01010e",
  "00000000000000",
  "0000001f000000",
];
const logos = new Map(
  Object.values(icons)
    .filter((o) => o.slug)
    .map((o) => [o.slug, o.path]),
);
const rows = [];
mkdirSync("profile/cards", { recursive: true });
for (const [mode, colors] of Object.entries(palette)) {
  const [bg, border, ink, muted, ...q] = colors.split(" ").map((s) => "#" + s);
  const red = q[4],
    dark = mode === "dark";
  const tones = dark
    ? [
        "#FF5A5E",
        "#F93E45",
        "#E1141A",
        "#BB1319",
        "#9A1218",
        "#781016",
        "#5A0D12",
      ]
    : [
        "#9A0B10",
        "#BC0F15",
        "#E1141A",
        "#EC514D",
        "#F08A80",
        "#F5A89F",
        "#F7C6BF",
      ];
  let chars = "";
  function txt(
    x,
    y,
    s,
    size = 24,
    color = ink,
    anchor = "start",
    limit = Infinity,
  ) {
    chars += s;
    return `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}" font-size="${Math.min(size, limit / (String(s).length * 0.61))}">${esc(s)}</text>`;
  }
  function box(x, y, w, h = w, color = q[0], r = 3, stroke = "none") {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}" stroke="${stroke}"/>`;
  }
  const anim = (body, delay = 0, type = "pop") =>
    `<g class="${type}" style="animation-delay:${Math.round(delay)}ms">${body}</g>`;
  const head = (s, y = 49) =>
    seq(4, (i) =>
      box(
        33 + (i % 2) * 13,
        y - 21 + Math.floor(i / 2) * 13,
        10,
        10,
        q[[2, 4, 3, 1][i]],
        2,
      ),
    ) + txt(72, y, s, 27);
  const label = (w) =>
    sample ? txt(w - 32, 48, "Sample data", 19, red, "end") : "";
  const icon = (name, x, y, size) => {
    const path = logos.get(
      name
        .toLowerCase()
        .replaceAll(".", "dot")
        .replace(/[^a-z0-9]/g, ""),
    );
    const fallback =
      {
        Email: "M2 5H22V19H2Z M2 6L12 14L22 6",
        LinkedIn: "M4 9V21 M4 4V5 M10 21V9 M10 14C10 7 21 7 21 14V21",
      }[name] || "M8 5L1 12L8 19 M16 5L23 12L16 19 M14 3L10 21";
    return `<g transform="translate(${x} ${y}) scale(${size / 24})"><path d="${path || fallback}" ${path ? 'fill="' + red + '"' : 'fill="none" stroke="' + red + '" stroke-width="2.5"'}/></g>`;
  };
  async function card(id, w, h, alt, body, url = "") {
    const b64 = (
      await subset(font, [...new Set(chars)].join(""), {
        targetFormat: "woff2",
      })
    ).toString("base64");
    chars = "";
    const css = `@font-face{font-family:JB;src:url(data:font/woff2;base64,${b64}) format('woff2')}:target *{animation:none!important}text{font-family:JB,monospace;font-variant-ligatures:none}
@media (prefers-reduced-motion:no-preference){
.pop,.flip,.drop,.line,.lit,.shine{transform-box:fill-box;transform-origin:center;animation:pop 12s ease-in-out infinite backwards}
.flip{animation-name:flip}.drop{animation-name:drop}.line{animation-name:line;transform-origin:top}.lit{animation-name:lit}.shine{animation-name:shine}
@keyframes pop{0%,96%,100%{opacity:0;transform:scale(.15)}2%{opacity:1;transform:scale(1.09)}3%,86%{opacity:1;transform:scale(1)}}
@keyframes flip{0%,95%,100%{opacity:0;transform:rotateY(90deg)}4%,86%{opacity:1;transform:rotateY(0)}}
@keyframes drop{0%,95%,100%{opacity:0;transform:translateY(-35px)}3%,86%{opacity:1;transform:translateY(0)}}
@keyframes line{0%,98%,100%{transform:scaleY(0)}12%,88%{transform:scaleY(1)}}
@keyframes lit{0%,83%,100%{opacity:0}2%,73%{opacity:1}}
@keyframes shine{0%,14%,100%{opacity:0;transform:translateX(-240px)}15%{opacity:.6}25%{opacity:0;transform:translateX(900px)}}
}`;
    writeFileSync(
      `profile/cards/${id}-${mode}.svg`,
      `<svg id="still" xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><title>${esc(alt)}</title><style>${css}</style>${box(1, 1, w - 2, h - 2, bg, 21, border)}${body}</svg>\n`,
    );
    if (!dark) rows.push({ id, w, alt, url });
  }
  const face = seq(1600, (i) => {
    const [r, g, b, a] = rgba.subarray(i * 4, i * 4 + 4),
      x = i % 40,
      y = Math.floor(i / 40);
    const empty =
      a < 100 ||
      Math.min(r, g, b) > 241 ||
      (c.photo.removePurple && b > 130 && b > r + 13 && b > g + 18);
    const color = empty
      ? q[0]
      : tones[Math.min(6, Math.floor((r * 0.3 + g * 0.59 + b * 0.11) / 36))];
    return anim(
      box(35 + x * 9, 31 + y * 9, 7.7, 7.7, color, 1.65),
      (x + y) * 14,
    );
  });
  const name = c.name.toUpperCase(),
    cols = name.length * 6 - 1;
  if (!/^[A-Z0-9 -]{1,8}$/.test(name))
    throw Error("Use 1–8 pixel letters A-Z, digits, spaces or hyphens");
  const step = Math.min(22, 772 / cols);
  let mask = "",
    letters = "";
  const grid = seq(7 * cols, (i) => {
    const x = i % cols,
      y = Math.floor(i / cols),
      glyph = glyphs[alphabet.indexOf(name[Math.floor(x / 6)])];
    const block = (color) =>
      box(455 + x * step, 98 + y * step, step - 3, step - 3, color, 3);
    if (
      x % 6 < 5 &&
      parseInt(glyph.slice(y * 2, y * 2 + 2), 16) & (16 >> x % 6)
    ) {
      letters += anim(block(red), 380 + (1000 * x) / cols + y * 20);
      mask += block("white");
    }
    const rand = parseInt(hash(name + i), 16) % 100;
    return anim(block(q[rand < 73 ? 0 : rand < 96 ? 1 : 2]), x * 9 + y * 21);
  });
  const shine = `<defs><clipPath id="letters">${mask}</clipPath><linearGradient id="glow"><stop stop-color="white" stop-opacity="0"/><stop offset=".5" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient></defs><g clip-path="url(#letters)">${anim('<rect x="455" y="90" width="210" height="170" fill="url(#glow)" opacity="0" class="shine"/>', 0, "sweep")}</g>`;
  await card(
    "header",
    1280,
    420,
    [c.name, c.role, c.location].join(" · "),
    face +
      grid +
      letters +
      shine +
      txt(455, 63, "@" + username, 24, red) +
      txt(455, 310, c.role, 27, ink, "start", 785) +
      anim(
        box(455, 350, 15, 15, q[3]) + txt(484, 366, c.location, 24, muted),
        1050,
      ),
  );
  const log =
    head("git log --graph") +
    anim(box(45, 98, 4, 168, q[2]), 130, "line") +
    c.about
      .map(({ message, date }, i) => {
        const y = 108 + i * 56;
        return anim(
          box(37, y - 17, 20, 20, i ? q[2] : red, 4, bg) +
            txt(80, y, hash(message), 22, red) +
            (i ? "" : txt(204, y, "(HEAD -> main)", 21, red)) +
            txt(i ? 204 : 402, y, message, 23, ink, "start", i ? 870 : 672) +
            txt(1240, y, date, 21, muted, "end", 146),
          i * 440,
        );
      })
      .join("");
  await card(
    "about",
    1280,
    324,
    c.about.map((a) => a.message + " · " + a.date).join(" / "),
    log,
  );
  const stack =
    head("Stack") +
    c.stack
      .map((name, i) => {
        const x = 33 + (i % 8) * 153,
          y = 80 + Math.floor(i / 8) * 151;
        return anim(
          box(x, y, 140, 140, q[0], 13) +
            icon(name, x + 44, y + 24, 52) +
            txt(x + 70, y + 114, name, 20, ink, "middle", 126),
          i * 92,
          "flip",
        );
      })
      .join("");
  await card(
    "stack",
    1280,
    100 + 151 * Math.ceil(c.stack.length / 8),
    c.stack.join(", "),
    stack,
  );
  const note = sample ? "Sample data. " : "";
  const metrics = ["Commits", "PRs", "Issues", "Stars", "Repos"],
    values = [d.commits, d.prs, d.issues, d.stars, d.repos];
  const towers = values
    .map((n, i) => {
      const count = n
        ? Math.max(
            1,
            Math.round((10 * Math.log1p(n)) / Math.log1p(Math.max(...values))),
          )
        : 0;
      const x = 83 + i * 116;
      return (
        txt(x, 338, metrics[i], 21, muted, "middle") +
        anim(
          txt(x, 285 - count * 20, fmt(n), 24, ink, "middle", 108),
          count * 96,
        ) +
        seq(count * 4, (j) =>
          anim(
            box(
              x - 38 + (j % 4) * 20,
              284 - Math.floor(j / 4) * 20,
              17,
              17,
              q[4 - Math.floor(j / 12)],
            ),
            j * 25 + i * 92,
            "drop",
          ),
        )
      );
    })
    .join("");
  await card(
    "stats",
    630,
    374,
    note + metrics.map((m, i) => m + " " + values[i]).join(", "),
    head("GitHub") + label(630) + towers,
  );
  const parts = distribution(d.languages),
    paints = [red, q[3], q[2], muted, q[1]];
  const squares = parts.flatMap((p, i) => Array(p.pct).fill(paints[i]));
  const langs =
    seq(100, (i) =>
      anim(
        box(
          34 + (i % 10) * 26,
          84 + Math.floor(i / 10) * 26,
          22,
          22,
          squares[i] || q[0],
          4,
        ),
        i * 15,
      ),
    ) +
    (parts.length
      ? parts
          .map(({ name, pct }, i) => {
            const y = 222 + (i - (parts.length - 1) / 2) * 51;
            return anim(
              box(323, y - 17, 18, 18, paints[i]) +
                txt(354, y, name, 21, ink, "start", 177) +
                txt(596, y, pct + "%", 21, muted, "end"),
              i * 220,
            );
          })
          .join("")
      : txt(320, 220, "No language data", 20, muted));
  await card(
    "languages",
    630,
    374,
    note +
      "Languages by bytes. " +
      parts.map((p) => p.name + " " + p.pct + "%").join(", "),
    head("Languages") + label(630) + langs,
  );
  const { weeks, totalContributions } = d.calendar,
    days = weeks.flatMap((w) => w.contributionDays);
  const { best, current } = streaks(days);
  const date = (s) =>
    new Date(s + "T12:00Z").toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });
  const range = (a) =>
    a.length ? date(a[0].date) + " – " + date(a.at(-1).date) : "No active days";
  const levels = [
    "NONE",
    "FIRST_QUARTILE",
    "SECOND_QUARTILE",
    "THIRD_QUARTILE",
    "FOURTH_QUARTILE",
  ];
  const pitch = Math.min(16, 856 / weeks.length);
  let last = -100;
  const heat = weeks
    .map(({ contributionDays }, i) => {
      const x = 36 + i * pitch;
      let cells = "";
      if (
        contributionDays.some((day) => day.date.endsWith("-01")) &&
        i - last >= 3 &&
        i < weeks.length - 2
      ) {
        last = i;
        cells += txt(
          x,
          105,
          date(contributionDays.at(-1).date).split(" ")[0],
          17,
          muted,
        );
      }
      return (
        cells +
        contributionDays
          .map((day) => {
            const y = 124 + day.weekday * 18,
              k = best.indexOf(day),
              level = day.contributionLevel
                ? levels.indexOf(day.contributionLevel)
                : Math.ceil(day.contributionCount / 3.25);
            return (
              anim(box(x, y, 13, 13, q[level], 2), i * 19 + day.weekday * 18) +
              (k < 0
                ? ""
                : `<g opacity="1" class="lit" style="animation-delay:${1350 + Math.floor((1400 * k) / best.length)}ms">${box(x, y, 13, 13, red, 2, ink)}</g>`)
            );
          })
          .join("")
      );
    })
    .join("");
  const summary = [
    [fmt(totalContributions), "contributions", range(days)],
    [current.length, "current streak", range(current)],
    [best.length, "longest streak", range(best)],
  ];
  await card(
    "streak",
    1280,
    318,
    note + summary.map((a) => a.join(" ")).join(", "),
    head("Contribution streak") +
      label(1280) +
      heat +
      txt(36, 284, days[0].date + " / " + days.at(-1).date, 19, muted) +
      txt(680, 284, "Less", 17, muted) +
      seq(5, (i) => box(734 + i * 20, 270, 15, 15, q[i])) +
      txt(840, 284, "More", 17, muted) +
      box(913, 76, 2, 209, border) +
      summary
        .map(([n, s, r], i) =>
          anim(
            txt(944, 102 + i * 77, n, 28, red, "start", 91) +
              txt(1244, 102 + i * 77, s, 21, ink, "end") +
              txt(1244, 131 + i * 77, r, 18, muted, "end"),
            i * 300,
          ),
        )
        .join(""),
  );
  await card(
    "projects",
    1280,
    82,
    "Selected projects",
    head("Selected projects") +
      seq(18, (i) =>
        anim(box(889 + i * 20, 33, 15, 15, q[Math.floor(i / 4)]), i * 73),
      ),
  );
  for (const [i, p] of c.projects.entries()) {
    let lines = [""],
      offset = 0;
    for (const word of p.description.split(" ")) {
      if (lines.at(-1).length + word.length > 39) lines.push("");
      lines[lines.length - 1] = (lines.at(-1) + " " + word).trim();
    }
    const tags = p.tags
      .map((tag, j) => {
        const width = tag.length * 11 + 25,
          x = 598 - offset - width;
        offset += width + 9;
        return anim(
          box(x, 181, width, 37, q[0], 7) +
            txt(x + width / 2, 206, tag, 18, muted, "middle"),
          700 - j * 120,
        );
      })
      .join("");
    await card(
      "project-" + (i + 1),
      630,
      244,
      p.name + ". " + p.description + " " + p.language,
      anim(txt(32, 52, p.name, 27, ink, "start", 515)) +
        seq(25, (j) =>
          [0, 1, 2, 3, 4, 8, 9, 12, 14, 16, 19, 20, 24].includes(j)
            ? anim(
                box(
                  566 + (j % 5) * 6,
                  29 + Math.floor(j / 5) * 6,
                  5,
                  5,
                  red,
                  1,
                ),
                j * 32,
              )
            : "",
        ) +
        lines
          .map((s, j) =>
            anim(
              txt(32, 95 + j * 30, s, 23, muted, "start", 560),
              250 + j * 135,
            ),
          )
          .join("") +
        box(32, 192, 14, 14, q[3]) +
        txt(57, 207, p.language, 20, ink, "start", 530 - offset) +
        tags,
      p.link,
    );
  }
  for (const [name, url] of Object.entries(c.links)) {
    await card(
      "link-" + name.toLowerCase(),
      300,
      92,
      name + (url ? "" : " (URL pending)"),
      anim(icon(name, 31, 26, 40), 100, "flip") +
        anim(txt(92, 55, name, 26), 310) +
        seq(3, (i) =>
          anim(box(261, 30 + i * 13, 8, 8, q[i + 1], 2), 400 + i * 160),
        ),
      url,
    );
  }
  await card(
    "footer",
    1280,
    100,
    "git push origin main — Everything up-to-date",
    txt(33, 59, "$ git push origin main", 24) +
      seq(25, (i) =>
        anim(box(398 + i * 19, 42, 15, 15, q[1 + Math.floor(i / 7)]), i * 65),
      ) +
      anim(txt(1245, 59, "Everything up-to-date", 24, red, "end"), 1770),
  );
}
function group(preview = "") {
  let html = "";
  for (let i = 0; i < rows.length; ) {
    const n = { 630: 2, 300: 4 }[rows[i].w] || 1;
    const width = { 1: 100, 2: 49, 4: 23 }[n];
    html +=
      '<p align="center">' +
      rows
        .slice(i, i + n)
        .map(({ id, alt, url }) => {
          const src = (mode) => "profile/cards/" + id + "-" + mode + ".svg";
          const img = `<img width="${width}%" alt="${esc(alt)}" src="${src(preview || "light")}">`;
          const still = (mode) => src(mode) + "#still";
          const pic = preview
            ? `<picture style="display:contents"><source media="(prefers-reduced-motion: reduce)" srcset="${still(preview)}">${img}</picture>`
            : `<picture><source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="${still("dark")}"><source media="(prefers-reduced-motion: reduce)" srcset="${still("light")}"><source media="(prefers-color-scheme: dark)" srcset="${src("dark")}">${img}</picture>`;
          if (url && !/^(https:\/\/|mailto:)/.test(url))
            throw Error("Invalid link " + url);
          return url ? `<a href="${esc(url)}">${pic}</a>` : pic;
        })
        .join(" ") +
      "</p>\n\n";
    i += n;
  }
  return html;
}
writeFileSync("README.md", group().trimEnd() + "\n");
const preview = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(c.name)} · Profile preview</title>
<style>body{margin:0;font:14px monospace}section{padding:24px 10px}section+section{background:#0d1117;color:white}main,nav{max-width:896px;margin:auto}nav{display:flex;justify-content:space-between;padding:8px 0 20px}a{color:inherit}p{display:flex;justify-content:space-between;margin:0 0 12px}p a{display:contents}img{display:block}</style>${["light", "dark"].map((m, i) => `<section id="${m}"><nav>${m.toUpperCase()} / @${esc(username)} <a href="#${i ? "light" : "dark"}">View ${i ? "light" : "dark"} theme</a></nav><main>${group(m)}</main></section>`).join("")}</html>`;
writeFileSync(
  "preview.html",
  preview.replace(
    /(src|srcset)="(profile\/cards\/[^"#]+)(#still)?"/g,
    (_, attr, path, hash) =>
      attr +
      '="data:image/svg+xml;base64,' +
      readFileSync(path).toString("base64") +
      (hash || "") +
      '"',
  ),
);
console.log(
  "Rendered " +
    rows.length * 2 +
    " cards" +
    (sample ? " with labeled sample data" : " from GitHub"),
);
