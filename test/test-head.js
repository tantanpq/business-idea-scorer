const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");

const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)[1];
const origin = "https://business-idea-scorer.vercel.app";

function attributes(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*["']([^"']*)["']/g)]
    .map(([, name, value]) => [name.toLowerCase(), value]));
}

function meta(key) {
  const matches = [...head.matchAll(/<meta\b[^>]*>/gi)].map(([tag]) => attributes(tag))
    .filter(attrs => attrs.name === key || attrs.property === key);
  assert.equal(matches.length, 1, `expected exactly one ${key} meta tag`);
  assert.ok(matches[0].content, `${key} must have content`);
  return matches[0].content;
}

test("head has one production canonical and a useful description", () => {
  const canonical = [...head.matchAll(/<link\b[^>]*>/gi)].map(([tag]) => attributes(tag))
    .filter(attrs => (attrs.rel || "").split(/\s+/).includes("canonical"));
  assert.equal(canonical.length, 1);
  assert.equal(canonical[0].href, `${origin}/`);
  const description = meta("description");
  assert.ok(description.length >= 50 && description.length <= 160);
});

test("Open Graph and Twitter metadata describe the page consistently", () => {
  assert.equal(meta("og:title"), head.match(/<title>(.*?)<\/title>/i)[1]);
  assert.equal(meta("og:description"), meta("description"));
  assert.equal(meta("og:url"), `${origin}/`);
  assert.equal(meta("og:type"), "website");
  assert.equal(meta("twitter:card"), "summary_large_image");
  assert.ok(meta("og:image:alt").length >= 20);
});

test("Open Graph image is a committed 1200x630 PNG on the production origin", () => {
  const url = new URL(meta("og:image"));
  assert.equal(url.origin, origin);
  assert.equal(url.search, "");
  assert.equal(url.hash, "");
  assert.match(url.pathname, /^\/og\/[\w-]+\.png$/);
  assert.equal(meta("og:image:type"), "image/png");
  assert.equal(meta("og:image:width"), "1200");
  assert.equal(meta("og:image:height"), "630");
  const png = fs.readFileSync(path.join(root, url.pathname.slice(1)));
  assert.deepEqual(png.subarray(0, 8), Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  assert.equal(png.toString("ascii", 12, 16), "IHDR");
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
});

test("committed preview reproduces from its template and bundled font offline", () => {
  const { renderOg } = require("../scripts/generate-og.js");
  assert.deepEqual(renderOg(), fs.readFileSync(path.join(root, "og", "preview.png")));
});
