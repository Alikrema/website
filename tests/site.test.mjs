import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { test } from "node:test";

const files = new Set(await readdir("_site", { recursive: true }));
const pages = [...files].filter(file => file.endsWith(".html"));
const origin = "https://www.alikrema.com";
const html = file => readFile("_site/" + file, "utf8");

test("all pages and local assets are reachable", async () => {
  for (const page of pages) {
    const source = await html(page);
    for (const [, ref] of source.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const url = new URL(ref, origin + "/" + page);
      if (url.origin !== origin) continue;
      const file = url.pathname.slice(1) + (url.pathname.endsWith("/") ? "index.html" : "");
      assert.ok(files.has(file), `${page} links to missing ${ref}`);
      if (url.hash) {
        assert.ok((await html(file)).includes(`id="${url.hash.slice(1)}"`), `Broken anchor ${ref}`);
      }
    }
  }
  for (const [, font] of (await html("site.css")).matchAll(/url\("\/(.*?)"\)/g)) {
    assert.ok(files.has(font), `Missing ${font}`);
  }
});

test("every page has working navigation, metadata, and a responsive layout", async () => {
  for (const page of pages) {
    if (page === "lore/index.html") continue;
    const doc = await html(page);
    assert.match(doc, /name="viewport" content="width=device-width/);
    assert.match(doc, /<link rel="icon" href="\/favicon.svg"/);
    assert.match(doc, /<meta name="description" content=".+"/);
    assert.match(doc, /<meta property="og:image" content="https:\/\/www.alikrema.com\/ali-krema.png"/);
    assert.equal(doc.match(/<h1\b/g)?.length, 1);
    for (const route of ["story", "work", "blog", "contact"]) {
      assert.ok(doc.includes(`href="/${route}/"`), `Missing ${route} on ${page}`);
    }
  }
  assert.ok(files.has("ali-krema.png"));
  const css = await html("site.css");
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /min-height: 100svh/);
  assert.doesNotMatch(css, /overflow(-y)?:\s*hidden/);
});

test("experiences keeps the work URL and lists the selected roles", async () => {
  assert.match(await html("index.html"), /href="\/work\/"\s*>experiences<\/a>/);
  const work = await html("work/index.html");
  assert.match(work, /<title>experiences · Ali Krema<\/title>/);
  assert.match(work, /<h1>experiences<\/h1>/);
  assert.match(work, /Borderless<small>co-founder &amp; CPO · Kai/);
  assert.match(work, /Aydi<small>applied AI engineer/);
  assert.match(work, /href="https:\/\/pennlabs\.org\/products\/penn-mobile\/">\s*<span>Penn Labs<small>Android mobile engineer/);
  assert.match(work, /Penn · CIS 1950<small>Android development instructor/);
  assert.match(work, /Penn · CIS 2400<small>teaching assistant · 3 semesters/);
  assert.doesNotMatch(work, /amit-learning|overflowapodcast|Overflow Podcast/i);
});

test("favorites stays unpublished and out of navigation", async () => {
  assert.ok(!files.has("favorites/index.html"));
  for (const page of pages) {
    assert.doesNotMatch(await html(page), /href="\/favorites\/?"/);
  }
});

test("old public links resolve and the complete article is readable", async () => {
  const slug = "blog/stop-fighting-your-babies/";
  assert.match(await html("lore/index.html"), /http-equiv="refresh" content="0; url=\/story\/"/);
  const index = await html("blog/index.html");
  assert.ok(index.includes(`href="/${slug}"`));
  const essay = await html(slug + "index.html");
  for (const page of [index, essay]) {
    assert.match(page, /<time datetime="2025-06-02">June 2, 2025<\/time>/);
  }
  assert.match(essay, /<article>[\s\S]+I just found out[\s\S]+The Real Lesson[\s\S]+stop fighting your babies[\s\S]+<\/article>/i);
  assert.doesNotMatch(essay, /licensed mental health advice|please seek professional help if needed/i);
});

test("contact links work without exposing the résumé or inactive social links", async () => {
  const contact = await html("contact/index.html");
  assert.doesNotMatch(contact, /mailto:|@gmail\.com|copy email address/i);
  assert.match(contact, /https:\/\/cal\.com\/ali-krema-dengzl\/quick-chat/);
  assert.match(contact, /https:\/\/www.linkedin.com\/in\/ali-krema\//);
  assert.match(contact, /https:\/\/github.com\/Alikrema/);
  assert.match(contact, /https:\/\/www.youtube.com\/@alikrema2.0/);
  assert.ok(![...files].some(file => file.endsWith(".pdf")));
  for (const page of pages) {
    assert.doesNotMatch(await html(page), /resume\.pdf|instagram\.com|retro-pages|og-pixel/);
  }
});
