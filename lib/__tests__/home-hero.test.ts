// The homepage hero: a silent drone video of rooftops, edge to edge behind
// the text at every width, under a navy shade, with a pause/play button in
// the bottom-right corner. The van panel (with its diagonal and yellow strip)
// and the roofs photo are gone. From 1024px up it is the 1920x1080 video and
// its poster, below that the 608x1080 portrait crop and its poster; neither
// screen ever downloads the other's files, and the video only starts loading
// once the page has loaded. With reduce motion, Save-Data or a slow
// connection, the poster stays and nothing plays until the button is
// pressed. Every line of hero text keeps AA contrast against the brightest
// pixel behind it, in frames across the whole loop. Checked on the source,
// and (with a local production build and Playwright) in a real browser:
//   QUOTE_FORM_TEST_URL=http://127.0.0.1:3200 NODE_PATH=$(npm root -g) npm test
// The browser checks are skipped otherwise. Requests off the test server are blocked.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { SITE_CSP } from "@/lib/security-headers";

const PAGE = readFileSync("app/page.tsx", "utf8");
const HERO = PAGE.slice(PAGE.indexOf('<section id="hero"'), PAGE.indexOf("</section>", PAGE.indexOf('<section id="hero"')));
const VIDEO_SOURCE = readFileSync("components/HeroVideo.tsx", "utf8");
const CSS = readFileSync("app/globals.css", "utf8");

const FILES = {
  wide: { video: "/images/hero-houses-loop.mp4", poster: "/images/hero-houses-poster.webp", size: [1920, 1080], maxBytes: 3_000_000 },
  narrow: { video: "/images/hero-houses-loop-mobile.mp4", poster: "/images/hero-houses-poster-mobile.webp", size: [608, 1080], maxBytes: 1_000_000 },
} as const;

// The boxes of an MP4 file (or of the box between start and end).
function boxes(buf: Buffer, start = 0, end = buf.length) {
  const out: { type: string; start: number; end: number }[] = [];
  for (let i = start; i + 8 <= end; ) {
    let size = buf.readUInt32BE(i);
    let header = 8;
    if (size === 1) [size, header] = [Number(buf.readBigUInt64BE(i + 8)), 16];
    if (size === 0) size = end - i;
    out.push({ type: buf.toString("latin1", i + 4, i + 8), start: i + header, end: i + size });
    i += size;
  }
  return out;
}
const child = (buf: Buffer, box: { start: number; end: number }, type: string) => boxes(buf, box.start, box.end).find((b) => b.type === type)!;

test("the four files as uploaded: H.264 video with no sound, ready to start before it has all arrived, and the first frames as posters", async () => {
  for (const f of Object.values(FILES)) {
    const poster = await sharp(join("public", f.poster)).metadata();
    assert.deepEqual([poster.format, poster.width, poster.height], ["webp", ...f.size], f.poster);
    const buf = readFileSync(join("public", f.video));
    assert.ok(statSync(join("public", f.video)).size <= f.maxBytes, f.video);
    const top = boxes(buf);
    assert.equal(top[0].type, "ftyp", f.video);
    // The index (moov) comes before the frames (mdat), so playback starts at once.
    assert.ok(top.findIndex((b) => b.type === "moov") < top.findIndex((b) => b.type === "mdat"), f.video);
    const moov = top.find((b) => b.type === "moov")!;
    const tracks = boxes(buf, moov.start, moov.end).filter((b) => b.type === "trak");
    // One track, and it is video: no sound at all.
    assert.equal(tracks.length, 1, f.video);
    const mdia = child(buf, tracks[0], "mdia");
    assert.equal(buf.toString("latin1", child(buf, mdia, "hdlr").start + 8, child(buf, mdia, "hdlr").start + 12), "vide");
    const tkhd = child(buf, tracks[0], "tkhd");
    const at = tkhd.start + (buf[tkhd.start] === 1 ? 88 : 76);
    assert.deepEqual([buf.readUInt32BE(at) / 65536, buf.readUInt32BE(at + 4) / 65536], [...f.size], f.video);
    const stsd = child(buf, child(buf, child(buf, mdia, "minf"), "stbl"), "stsd");
    assert.equal(buf.toString("latin1", stsd.start + 12, stsd.start + 16), "avc1", f.video);
  }
});

test("the hero: HeroVideo around the text, with no van panel, no roofs photo and no other image", () => {
  assert.match(PAGE, /^import HeroVideo from "@\/components\/HeroVideo";$/m);
  assert.match(HERO, /^<section id="hero" className="relative bg-blue-900 text-white overflow-hidden">\s*<HeroVideo>\s*\{\/\* Content \*\/\}\s*<div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">/);
  assert.match(HERO, /<HeroCaseStudyTeaser \/>\s*<\/div>\s*<\/div>\s*<\/HeroVideo>\s*$/);
  // Left-aligned in the container, at most 700px wide from 1024px up.
  assert.match(HERO, /<div className="lg:max-w-\[700px\]">\s*<p className="text-blue-300 text-sm font-semibold uppercase tracking-widest mb-4">/);
  for (const gone of ["<Image", "<img", "<picture", "hero-van", "unsplash", "bg-yellow-400", "clipPath", "drop-shadow", "aspect-square"]) {
    assert.ok(!HERO.includes(gone), gone);
  }
  for (const gone of ["hero-van", "getImageProps", "EMPTY_GIF", "HERO_VAN", "photo-1464082354059"]) assert.ok(!PAGE.includes(gone), gone);
  // The words, as they were.
  const text = HERO.replace(/\s+/g, " ");
  for (const words of [
    "Hampshire &amp; Dorset",
    '<span className="text-yellow-400">#1</span> Tracked Flyer Distribution in Hampshire and Dorset',
    "We deliver and track your leaflets and flyers by GPS, directly through letterboxes across Hampshire and Dorset, helping local businesses reach real customers in the right postcodes.",
    "Get a Free Quote",
    '<span className="relative z-10">See Our Case Studies</span>',
    "<span>Rated 5.0 on Google by local businesses</span>",
  ]) assert.ok(text.includes(words), words);
});

test("HeroVideo: a poster per screen in a <picture>, a muted looping <video> with no source in the page, the button, and the still-only checks", () => {
  assert.match(VIDEO_SOURCE, /^"use client";/);
  assert.match(VIDEO_SOURCE, /const WIDE = "\(min-width: 1024px\)";/);
  for (const f of Object.values(FILES)) {
    assert.ok(VIDEO_SOURCE.includes(`video: "${f.video}", poster: "${f.poster}"`), f.video);
  }
  assert.match(
    VIDEO_SOURCE,
    /<picture>\s*<source media=\{WIDE\} srcSet=\{HERO_MEDIA\.wide\.poster\} width=\{1920\} height=\{1080\} \/>[\s\S]*?<img\s+src=\{HERO_MEDIA\.narrow\.poster\}\s+alt=""\s+width=\{608\}\s+height=\{1080\}\s+fetchPriority="high"\s+className="absolute inset-0 h-full w-full object-cover transform-gpu backface-hidden"\s+\/>\s*<\/picture>/
  );
  const video = /<video\s+ref=\{videoRef\}([\s\S]*?)\/>/.exec(VIDEO_SOURCE)![1];
  for (const attribute of ["muted", "loop", "playsInline", 'preload="none"', 'aria-hidden="true"', 'className="absolute inset-0 h-full w-full object-cover transform-gpu backface-hidden"']) {
    assert.ok(new RegExp(`(^|\\s)${attribute.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(\\s|$)`).test(video), attribute);
  }
  // No source, poster or autoplay in the page: the script chooses the file once the page has loaded.
  assert.doesNotMatch(video, /\bsrc=|poster=|autoPlay|controls/);
  assert.doesNotMatch(VIDEO_SOURCE, /<source\b[^>]*\.mp4/);
  assert.match(VIDEO_SOURCE, /if \(document\.readyState === "complete"\) onLoad\(\);\s*else window\.addEventListener\("load", onLoad, \{ once: true \}\);/);
  assert.match(VIDEO_SOURCE, /const size = window\.matchMedia\(WIDE\)\.matches \? "wide" : "narrow";/);
  // Reduce motion, Save-Data and slow connections: the poster only.
  assert.match(VIDEO_SOURCE, /window\.matchMedia\("\(prefers-reduced-motion: reduce\)"\)\.matches/);
  assert.match(VIDEO_SOURCE, /Boolean\(connection\?\.saveData\) \|\| \["slow-2g", "2g", "3g"\]\.includes\(connection\?\.effectiveType \?\? ""\)/);
  // The button: 44px, bottom-right, its label saying what it will do.
  assert.match(VIDEO_SOURCE, /aria-label=\{playing \? "Pause background video" : "Play background video"\}/);
  const button = /<button\s+type="button"\s+onClick=\{toggle\}[\s\S]*?className="([^"]+)"/.exec(VIDEO_SOURCE)![1].split(" ");
  for (const c of ["absolute", "bottom-3", "right-3", "lg:bottom-4", "lg:right-4", "h-11", "w-11", "focus-visible:outline-2", "focus-visible:outline-[#facc15]"]) {
    assert.ok(button.includes(c), c);
  }
  // The text sits between the shade and the button, in that order.
  assert.ok(VIDEO_SOURCE.indexOf('className="hero-video-shade') < VIDEO_SOURCE.indexOf("{children}"));
  assert.ok(VIDEO_SOURCE.indexOf("{children}") < VIDEO_SOURCE.indexOf("<button"));
  for (const f of ["components/HeroVideo.tsx", "app/page.tsx"]) assert.doesNotMatch(readFileSync(f, "utf8"), /[\u2013\u2014]/, f);
});

test("the shade: navy, even below 1024px, darker across the text and lighter to the right from 1024px", () => {
  assert.match(CSS, /\.hero-video-shade \{\s*background-color: rgb\(23 37 84 \/ 0\.82\);\s*\}/);
  assert.match(
    CSS,
    /@media \(min-width: 1024px\) \{\s*\.hero-video-shade \{\s*background-color: transparent;\s*background-image: linear-gradient\(to right, rgb\(23 37 84 \/ 0\.82\) max\(732px, calc\(50% \+ 156px\)\), rgb\(23 37 84 \/ 0\.35\)\);\s*\}\s*\}/
  );
  assert.doesNotMatch(CSS, /[\u2013\u2014]/);
});

test("the Content-Security-Policy lets the page play its own videos and nothing more: no media-src, so default-src 'self' applies", () => {
  const directives = SITE_CSP.split(";").map((d) => d.trim()).filter(Boolean);
  assert.equal(directives[0], "default-src 'self'");
  assert.ok(!directives.some((d) => d.startsWith("media-src")));
  assert.ok(directives.some((d) => d.startsWith("img-src 'self'")));
});

const BASE = process.env.QUOTE_FORM_TEST_URL ?? "";
/* eslint-disable @typescript-eslint/no-explicit-any */
type Browser = { newContext(options: object): Promise<any>; close(): Promise<void> };
type Playwright = { chromium: { launch(): Promise<Browser> } };
let playwright: Playwright | null = null;
try {
  if (BASE) playwright = createRequire(join(process.cwd(), "package.json"))("playwright") as Playwright;
} catch {
  playwright = null;
}
const local = (() => {
  try {
    return ["localhost", "127.0.0.1", "::1", "[::1]"].includes(new URL(BASE).hostname);
  } catch {
    return false;
  }
})();
const skip = !BASE || !local ? "set QUOTE_FORM_TEST_URL to a local production build to run" : !playwright ? "Playwright is not available" : false;

let browser: Browser;
before(async () => {
  if (skip) return;
  browser = await playwright!.chromium.launch();
});
after(async () => {
  if (skip) return;
  await browser.close();
});

const NARROW = [320, 390, 768, 1023];
const WIDE_WIDTHS = [1024, 1280, 1440, 1920];

// Opens the homepage. `connection` stands in for navigator.connection; `play`
// waits for the video to be playing.
async function open(width: number, options: { reduce?: boolean; connection?: object; play?: boolean } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: options.reduce ? "reduce" : "no-preference" });
  const page = await ctx.newPage();
  const requested: { url: string; afterLoad: boolean }[] = [];
  let loaded = false;
  page.on("load", () => (loaded = true));
  page.on("request", (r: any) => requested.push({ url: decodeURIComponent(r.url()), afterLoad: loaded }));
  await page.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r: any) => r.abort());
  // What the hero's video has when the load event starts (this listener runs before the page's own).
  // (A string, as the test runner's helpers for named functions aren't in the page.)
  await page.addInitScript(`
    const connection = ${JSON.stringify(options.connection ?? null)};
    if (connection) Object.defineProperty(Navigator.prototype, "connection", { get() { return connection; }, configurable: true });
    addEventListener("load", function () {
      const v = document.querySelector("#hero video");
      window.__atLoad = { src: v ? v.getAttribute("src") ?? "" : null, mp4: performance.getEntriesByType("resource").some(function (e) { return e.name.includes(".mp4"); }) };
    });
  `);
  await page.goto(BASE + "/", { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  if (options.play !== false) {
    await page.waitForFunction(() => {
      const v = document.querySelector("#hero video") as HTMLVideoElement;
      return v.readyState >= 3 && !v.paused && v.currentTime > 0;
    }, null, { timeout: 30000 });
  }
  return { ctx, page, requested };
}

const name = (u: string) => u.replace(/^https?:\/\/[^/]+/, "").split("?")[0];
const mp4s = (requested: { url: string }[]) => [...new Set(requested.map((r) => name(r.url)).filter((u) => u.endsWith(".mp4")))];
const posters = (requested: { url: string }[]) => [...new Set(requested.map((r) => name(r.url)).filter((u) => u.includes("hero-houses-poster")))];

async function heroState(page: any) {
  return page.evaluate(() => {
    const hero = document.querySelector("#hero")!;
    const h = hero.getBoundingClientRect();
    const v = hero.querySelector("video") as HTMLVideoElement;
    const vr = v.getBoundingClientRect();
    const img = hero.querySelector("picture img") as HTMLImageElement;
    const shade = getComputedStyle(hero.querySelector(".hero-video-shade")!);
    const text = hero.querySelector(":scope > div.relative > div")!.getBoundingClientRect();
    const container = hero.querySelector(":scope > div.relative")!.getBoundingClientRect();
    const teaser = hero.querySelector(":scope > div.relative button")!.getBoundingClientRect();
    const button = hero.querySelector(":scope > button")!;
    const b = button.getBoundingClientRect();
    return {
      hero: { w: h.width, h: h.height },
      video: {
        box: [vr.left - h.left, vr.top - h.top, vr.width, vr.height],
        src: v.currentSrc.replace(/^https?:\/\/[^/]+/, ""),
        poster: v.getAttribute("poster"),
        muted: v.muted,
        loop: v.loop,
        playsinline: v.hasAttribute("playsinline"),
        ariaHidden: v.getAttribute("aria-hidden"),
        controls: v.controls,
        fit: getComputedStyle(v).objectFit,
        paused: v.paused,
      },
      poster: { current: img.currentSrc.replace(/^https?:\/\/[^/]+/, ""), complete: img.complete && img.naturalWidth > 0, box: [img.getBoundingClientRect().width, img.getBoundingClientRect().height], fit: getComputedStyle(img).objectFit, alt: img.getAttribute("alt") },
      images: hero.querySelectorAll("img").length,
      pictures: hero.querySelectorAll("picture").length,
      yellow: hero.querySelectorAll(".bg-yellow-400").length,
      shade: { colour: shade.backgroundColor, image: shade.backgroundImage },
      text: { left: text.left - container.left, right: text.right - h.left, width: text.width, containerLeft: container.left - h.left },
      gap: Math.round(h.bottom - teaser.bottom),
      teaserBottom: teaser.bottom - h.top,
      button: { label: button.getAttribute("aria-label"), box: [b.left - h.left, b.top - h.top, b.width, b.height], right: h.right - b.right, bottom: h.bottom - b.bottom },
      atLoad: (window as any).__atLoad,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
    };
  });
}

test("in the browser, below 1024px: the phone poster and video only, loaded after the page, filling the hero under an even shade", { skip }, async () => {
  for (const width of NARROW) {
    const { ctx, page, requested } = await open(width);
    try {
      const m = await heroState(page);
      assert.deepEqual(mp4s(requested), [FILES.narrow.video], `@${width}: ${mp4s(requested)}`);
      assert.deepEqual(posters(requested), [FILES.narrow.poster], `@${width}: ${posters(requested)}`);
      assert.ok(requested.filter((r) => r.url.endsWith(".mp4")).every((r) => r.afterLoad), `@${width}: the video after the load event`);
      assert.deepEqual(m.atLoad, { src: "", mp4: false }, `@${width}`);
      assert.equal(m.video.src, FILES.narrow.video);
      assert.equal(m.video.poster, FILES.narrow.poster);
      assert.equal(m.poster.current, FILES.narrow.poster);
      assert.ok(m.poster.complete);
      assert.equal(m.poster.alt, "");
      assert.deepEqual([m.video.muted, m.video.loop, m.video.playsinline, m.video.ariaHidden, m.video.controls], [true, true, true, "true", false], `@${width}`);
      assert.deepEqual([m.video.fit, m.poster.fit], ["cover", "cover"]);
      // Edge to edge: the video and its poster cover the whole hero.
      assert.deepEqual(m.video.box.map((v: number) => Math.round(v)), [0, 0, Math.round(m.hero.w), Math.round(m.hero.h)], `@${width}`);
      assert.deepEqual(m.poster.box.map((v: number) => Math.round(v)), [Math.round(m.hero.w), Math.round(m.hero.h)], `@${width}`);
      assert.deepEqual([m.images, m.pictures, m.yellow], [1, 1, 0], `@${width}: the poster is the only image`);
      assert.equal(m.shade.colour, "rgba(23, 37, 84, 0.82)");
      assert.equal(m.shade.image, "none");
      // The hero's own bottom padding (64px) after its last line, as before; the button below it, 12px from the corner.
      assert.equal(m.gap, 64, `@${width}`);
      assert.deepEqual([m.button.box[2], m.button.box[3], m.button.right, m.button.bottom].map(Math.round), [44, 44, 12, 12], `@${width}`);
      assert.ok(m.button.box[1] >= m.teaserBottom, `@${width}: the button clears the case study button`);
      assert.equal(m.button.label, "Pause background video");
      assert.ok(m.overflow <= 0, `@${width}: no sideways scroll`);
    } finally {
      await ctx.close();
    }
  }
});

test("in the browser, from 1024px: the desktop poster and video only, the text at most 700px from the container's left, the shade lighter on the right", { skip }, async () => {
  for (const width of WIDE_WIDTHS) {
    const { ctx, page, requested } = await open(width);
    try {
      const m = await heroState(page);
      assert.deepEqual(mp4s(requested), [FILES.wide.video], `@${width}: ${mp4s(requested)}`);
      assert.deepEqual(posters(requested), [FILES.wide.poster], `@${width}: ${posters(requested)}`);
      assert.ok(requested.filter((r) => r.url.endsWith(".mp4")).every((r) => r.afterLoad), `@${width}: the video after the load event`);
      assert.deepEqual(m.atLoad, { src: "", mp4: false }, `@${width}`);
      assert.equal(m.video.src, FILES.wide.video);
      assert.equal(m.video.poster, FILES.wide.poster);
      assert.equal(m.poster.current, FILES.wide.poster);
      assert.deepEqual(m.video.box.map((v: number) => Math.round(v)), [0, 0, Math.round(m.hero.w), Math.round(m.hero.h)], `@${width}`);
      assert.deepEqual([m.images, m.pictures, m.yellow], [1, 1, 0], `@${width}: no van, no yellow strip`);
      // The text: from the container's 32px padding, 700px wide.
      assert.equal(Math.round(m.text.left), 32, `@${width}`);
      assert.equal(Math.round(m.text.width), 700, `@${width}`);
      const darkTo = Math.max(732, m.hero.w / 2 + 156);
      assert.ok(Math.abs(m.text.right - darkTo) < 1, `@${width}: the text ends where the shade starts to lighten (${m.text.right} vs ${darkTo})`);
      assert.equal(m.shade.colour, "rgba(0, 0, 0, 0)");
      // "to right", as the browser writes it back.
      assert.equal(m.shade.image, "linear-gradient(90deg, rgba(23, 37, 84, 0.82) max(732px, 50% + 156px), rgba(23, 37, 84, 0.35))", `@${width}: ${m.shade.image}`);
      assert.deepEqual([m.button.box[2], m.button.box[3], m.button.right, m.button.bottom].map(Math.round), [44, 44, 16, 16], `@${width}`);
      assert.ok(m.button.box[0] > m.text.right, `@${width}: the button is clear of the text`);
      assert.ok(m.overflow <= 0, `@${width}`);
    } finally {
      await ctx.close();
    }
  }
});

test("in the browser: the button pauses and plays the video, by mouse and by keyboard (Enter and Space)", { skip }, async () => {
  for (const width of [390, 1440]) {
    const { ctx, page } = await open(width);
    try {
      const button = page.locator("#hero > button");
      const state = () => page.evaluate(() => ({ label: document.querySelector("#hero > button")!.getAttribute("aria-label"), paused: (document.querySelector("#hero video") as HTMLVideoElement).paused }));
      await button.click();
      assert.deepEqual(await state(), { label: "Play background video", paused: true }, `@${width}`);
      const t = await page.evaluate(() => (document.querySelector("#hero video") as HTMLVideoElement).currentTime);
      await page.waitForTimeout(400);
      assert.equal(await page.evaluate(() => (document.querySelector("#hero video") as HTMLVideoElement).currentTime), t, `@${width}: it stays still`);
      await button.focus();
      await page.keyboard.press("Enter");
      await page.waitForFunction(() => !(document.querySelector("#hero video") as HTMLVideoElement).paused);
      assert.deepEqual(await state(), { label: "Pause background video", paused: false }, `@${width}`);
      await page.keyboard.press("Space");
      assert.deepEqual(await state(), { label: "Play background video", paused: true }, `@${width}`);
      // A keyboard focus ring, in the site's yellow (once its colour has eased in).
      await page.waitForTimeout(300);
      const outline = await button.evaluate((b: HTMLElement) => [getComputedStyle(b).outlineStyle, getComputedStyle(b).outlineColor]);
      assert.deepEqual(outline, ["solid", "rgb(250, 204, 21)"], `@${width}`);
    } finally {
      await ctx.close();
    }
  }
});

test("in the browser: the video rests while the hero is out of view, and goes on when it is back", { skip }, async () => {
  const { ctx, page } = await open(390);
  try {
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForFunction(() => (document.querySelector("#hero video") as HTMLVideoElement).paused);
    assert.equal(await page.locator("#hero > button").getAttribute("aria-label"), "Pause background video");
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForFunction(() => !(document.querySelector("#hero video") as HTMLVideoElement).paused);
  } finally {
    await ctx.close();
  }
});

test("in the browser: crossing 1024px swaps the video and poster for the other screen's", { skip }, async () => {
  const { ctx, page, requested } = await open(1440);
  try {
    await page.setViewportSize({ width: 800, height: 900 });
    await page.waitForFunction((src: string) => (document.querySelector("#hero video") as HTMLVideoElement).currentSrc.endsWith(src), FILES.narrow.video);
    await page.waitForFunction(() => !(document.querySelector("#hero video") as HTMLVideoElement).paused);
    assert.equal(await page.locator("#hero video").getAttribute("poster"), FILES.narrow.poster);
    assert.deepEqual(mp4s(requested).sort(), [FILES.wide.video, FILES.narrow.video].sort());
  } finally {
    await ctx.close();
  }
});

test("in the browser: with reduce motion, Save-Data or a slow connection, the poster only, nothing loaded, until play is pressed", { skip }, async () => {
  const cases: [string, { reduce?: boolean; connection?: object }][] = [
    ["reduce motion", { reduce: true }],
    ["Save-Data", { connection: { saveData: true, effectiveType: "4g" } }],
    ["2g", { connection: { saveData: false, effectiveType: "2g" } }],
    ["3g", { connection: { saveData: false, effectiveType: "3g" } }],
  ];
  for (const [label, options] of cases) {
    for (const width of [390, 1440]) {
      const { ctx, page, requested } = await open(width, { ...options, play: false });
      try {
        await page.waitForTimeout(1500);
        const m = await heroState(page);
        assert.deepEqual(mp4s(requested), [], `${label} @${width}`);
        assert.equal(m.video.src, "", `${label} @${width}`);
        assert.ok(m.video.paused);
        assert.ok(m.poster.complete, `${label} @${width}: the poster shows`);
        assert.equal(m.button.label, "Play background video", `${label} @${width}`);
        await page.locator("#hero > button").click();
        await page.waitForFunction(() => !(document.querySelector("#hero video") as HTMLVideoElement).paused);
        assert.deepEqual(mp4s(requested), [width >= 1024 ? FILES.wide.video : FILES.narrow.video], `${label} @${width}`);
        assert.equal(await page.locator("#hero > button").getAttribute("aria-label"), "Pause background video");
      } finally {
        await ctx.close();
      }
    }
  }
  // And on a fast connection, without Save-Data, it plays by itself.
  const { ctx } = await open(390, { connection: { saveData: false, effectiveType: "4g" } });
  await ctx.close();
});

const lin = (c: number) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lum = ([r, g, b]: number[]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a: number[], b: number[]) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
// Seven frames across the 13.88s loop, the first and the last among them.
const FRAMES = [0, 2.3, 4.6, 6.9, 9.2, 11.5, 13.8];

test("in the browser: every line of hero text at AA against the brightest pixel behind it, in seven frames across the loop", { skip }, async () => {
  for (const width of [320, 390, 430, 768, 1023, 1024, 1280, 1440, 1920]) {
    const { ctx, page } = await open(width);
    try {
      // [selector, name, fixed colour]: 4.5:1 for normal text, 3:1 for large text (24px, or 18.66px
      // bold) and the stars. The case study button's words sit on its own see-through blue.
      const specs: [string, string, string | null][] = [
        ["p.text-blue-300", "eyebrow", null],
        ["h1", "heading", null],
        ["h1 span", "#1", null],
        ["h1 + p", "intro", null],
        ["a.cta-shimmer span", "See Our Case Studies", null],
        ["a[target=_blank] span", "rating line", null],
        ["a[target=_blank] svg", "stars", "#facc15"],
        ["button p", "case study button", null],
      ];
      // A string, as the test runner would wrap named functions in a helper the page doesn't have.
      const found = await page.evaluate(`(function (specs) {
        const hero = document.querySelector("#hero");
        const h = hero.getBoundingClientRect();
        const canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
        function rgba(css) {
          canvas.fillStyle = css.replace(/\\s*\\/\\s*[\\d.]+\\)$/, ")").replace(/^rgba\\((\\d+), (\\d+), (\\d+), [\\d.]+\\)$/, "rgb($1, $2, $3)");
          canvas.fillRect(0, 0, 1, 1);
          const a = /(?:\\/\\s*|, )([\\d.]+)\\)$/.exec(css);
          return { colour: Array.from(canvas.getImageData(0, 0, 1, 1).data).slice(0, 3), alpha: a ? Number(a[1]) : 1 };
        }
        function box(el) {
          const r = el.getBoundingClientRect();
          return { left: r.left - h.left, right: r.right - h.left, top: r.top - h.top, bottom: r.bottom - h.top };
        }
        const content = hero.querySelector(":scope > div.relative");
        const items = specs.map(function ([sel, name, fixed]) {
          const el = content.querySelector(sel);
          const style = getComputedStyle(el);
          const size = parseFloat(style.fontSize);
          const large = name === "stars" || size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700);
          return Object.assign({ name, large }, rgba(fixed || style.color), box(el));
        });
        const teaser = content.querySelector("button");
        const button = hero.querySelector(":scope > button");
        return { items, teaserBg: rgba(getComputedStyle(teaser).backgroundColor), button: Object.assign(box(button), { bg: rgba(getComputedStyle(button).backgroundColor), icon: rgba(getComputedStyle(button).color) }) };
      })(${JSON.stringify(specs)})`);
      // The video and its shade only.
      await page.addStyleTag({ content: "#hero > div.relative, #hero > button, header, .floating-quote-button { visibility: hidden !important; }" });
      await page.evaluate(() => (document.querySelector("#hero video") as HTMLVideoElement).pause());
      const wide = width >= 1024;
      for (const t of FRAMES) {
        await page.evaluate(
          (t: number) =>
            new Promise((done) => {
              const v = document.querySelector("#hero video") as HTMLVideoElement;
              v.addEventListener("seeked", () => requestAnimationFrame(() => requestAnimationFrame(done)), { once: true });
              v.currentTime = t;
            }),
          t
        );
        const { data, info: img } = await sharp(await page.locator("#hero").screenshot()).removeAlpha().raw().toBuffer({ resolveWithObject: true });
        // The brightest pixel in the rows an element covers: across the whole width below
        // 1024px (wherever the words wrap to), within its box (and 8px round it) from 1024px,
        // where the shade only stays dark across the text. Less the 2px edge that picks up the
        // page around the hero.
        const brightest = (b: { left: number; right: number; top: number; bottom: number }, own = false) => {
          let best = [0, 0, 0], bestL = -1;
          const x0 = wide || own ? Math.max(2, Math.floor(b.left) - 8) : 2;
          const x1 = wide || own ? Math.min(img.width - 3, Math.ceil(b.right) + 8) : img.width - 3;
          for (let y = Math.max(2, Math.floor(b.top) - 2); y <= Math.min(img.height - 3, Math.ceil(b.bottom) + 2); y++)
            for (let x = x0; x <= x1; x++) {
              const i = (y * img.width + x) * 3;
              const p = [data[i], data[i + 1], data[i + 2]];
              const L = lum(p);
              if (L > bestL) [best, bestL] = [p, L];
            }
          return best;
        };
        for (const it of found.items) {
          let under = brightest(it);
          if (it.name === "case study button") under = found.teaserBg.colour.map((c: number, i: number) => found.teaserBg.alpha * c + (1 - found.teaserBg.alpha) * under[i]);
          const r = ratio(it.colour, under);
          assert.ok(r >= (it.large ? 3 : 4.5), `@${width}, ${t}s: ${it.name} ${r.toFixed(2)}:1`);
        }
        // The pause button's icon against its own see-through navy (3:1, a graphic).
        const b = found.button;
        const under = brightest(b, true).map((c: number, i: number) => b.bg.alpha * b.bg.colour[i] + (1 - b.bg.alpha) * c);
        assert.ok(ratio(b.icon.colour, under) >= 3, `@${width}, ${t}s: the button's icon ${ratio(b.icon.colour, under).toFixed(2)}:1`);
      }
    } finally {
      await ctx.close();
    }
  }
});
