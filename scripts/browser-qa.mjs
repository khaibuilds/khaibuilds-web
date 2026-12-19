// Run against dist in an isolated browser. No live host or mail client is used.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "playwright-core";

/** @typedef {import("playwright-core").Page} Page */
const origin = "https://khaibuilds.test";
const policy = readFileSync("dist/_headers", "utf8").match(/Content-Security-Policy: (.*)/)?.[1];
assert(policy);
const headers = { "Content-Security-Policy": policy };
let layouts = 0, comparisons = 0, pastes = 0;

/** @param {Page} page @param {string} label */
async function checkLayout(page, label) {
  const view = await page.evaluate(async () => {
    await document.fonts.ready;
    const root = document.documentElement;
    const width = visualViewport?.width ?? root.clientWidth;
    const title = document.querySelector("h1");
    const offscreen = [...document.querySelectorAll("header a, header summary")].some(el => {
      const r = el.getBoundingClientRect();
      return r.width && (r.left < -1 || r.right > width + 1);
    });
    return {
      width, scrollWidth: root.scrollWidth, offscreen,
      titleOverflow: !title || title.scrollWidth > title.clientWidth + 1,
      fontError: [...document.fonts].some(font => font.status === "error")
    };
  });
  assert(view.scrollWidth <= view.width + 1 && !view.offscreen && !view.titleOverflow && !view.fontError,
    label + " " + JSON.stringify(view));
  layouts++;
}

/** @param {Page} page @param {string} label */
async function checkComparison(page, label) {
  const demo = page.locator(".fix-demo");
  await demo.locator('input[value="before"]').tap();
  assert(await demo.locator(".skills").evaluate(el =>
    getComputedStyle(el).overflowX === "hidden" && el.scrollWidth > el.clientWidth), label + " Before");
  await demo.locator('input[value="after"]').tap();
  const visible = await demo.evaluate(el => {
    const screen = el.querySelector(".screen")?.getBoundingClientRect();
    const bar = el.querySelector(".home-line")?.getBoundingClientRect();
    const list = el.querySelector(".skills");
    if (!screen || !bar || !list || getComputedStyle(list).flexWrap !== "wrap") return [];
    const bounds = list.getBoundingClientRect();
    // A chip can fit the list but be hidden behind the phone frame or home bar.
    return [...list.querySelectorAll("li")].filter(item => {
      const range = document.createRange();
      range.selectNodeContents(item);
      return [item.getBoundingClientRect(), range.getBoundingClientRect()].every(r =>
        r.width > 0 && r.height > 0 && r.left >= Math.max(bounds.left, screen.left) - 1 &&
        r.right <= Math.min(bounds.right, screen.right) + 1 && r.top >= screen.top && r.bottom < bar.top);
    }).map(item => item.innerText);
  });
  assert.deepEqual(visible, ["HTML", "CSS", "JavaScript", "QA"], label + " After");
  comparisons++;
}

/** @param {Page} page @param {string} prefix */
async function checkMenu(page, prefix) {
  const button = page.locator(".mobile-nav summary");
  if (!await button.isVisible()) {
    assert(await page.locator(".desktop-nav").isVisible() && await page.locator(".action-button").isVisible());
    return;
  }
  await button.tap();
  const contact = page.locator(".mobile-contact");
  assert.equal(await contact.getAttribute("href"), prefix + "contact/");
  await contact.scrollIntoViewIfNeeded();
  assert(await contact.evaluate(el => {
    const r = el.getBoundingClientRect();
    const target = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return r.bottom <= (visualViewport?.height ?? innerHeight) + 1 && el.contains(target);
  }), "Contact must be reachable in the menu");
  await page.keyboard.press("Escape");
  assert(await button.evaluate(el => document.activeElement === el && !el.closest("details")?.open));
}

/** @param {Page} page @param {boolean} vi */
async function checkCleaner(page, vi) {
  const source = page.locator("#source-list"), result = page.locator("#clean-list");
  const copy = page.locator("#copy-list"), error = page.locator("#list-error");
  const sample = await source.inputValue();
  const marker = "Dòng cuối", repeat = "An item that appears on multiple lines.\n";
  for (const size of [19999, 20000, 20001, 20018, 24150]) {
    const space = size - marker.length - 1;
    const data = repeat.repeat(Math.floor(space / repeat.length)) + "x".repeat(space % repeat.length) + "\n" + marker;
    await page.evaluate(text => navigator.clipboard.writeText(text), data);
    await source.press("Control+a");
    await source.press("Control+v");
    assert.equal(await source.inputValue(), data, "Paste must preserve even the last character");
    assert.equal(await error.isVisible(), size > 20000);
    assert.equal(await copy.isDisabled(), size > 20000);
    if (size > 20000) {
      assert.equal(await result.inputValue(), "");
      assert.match(await error.innerText(), vi ? /20\.000 ký tự/ : /20,000 characters/);
    } else {
      const expected = [...new Set(data.split("\n").filter(Boolean))].join("\n");
      assert.equal(await result.inputValue(), expected);
      await copy.tap();
      await page.waitForFunction(() => /Đã chép|Result copied/.test(document.querySelector("#list-status")?.textContent ?? ""));
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), expected);
    }
    pastes++;
  }
  await source.fill("A…Z");
  await source.evaluate(el => { if (el instanceof HTMLTextAreaElement) el.setSelectionRange(1, 2); });
  const insert = "🌱".repeat(19999);
  await page.evaluate(text => navigator.clipboard.writeText(text), insert);
  await source.press("Control+v");
  assert.equal(await source.inputValue(), "A" + insert + "Z");
  assert(await copy.isDisabled() && await error.isVisible());
  pastes++;
  await source.press("Backspace");
  assert.equal(await result.inputValue(), "A" + insert.slice(2) + "Z");
  assert(await copy.isEnabled() && await error.isHidden());
  await page.locator("#reset-list").tap();
  assert.equal(await source.inputValue(), sample);
}

for (const settings of ["defaultFontSize=16", "defaultFontSize=20", "defaultFontSize=24", "defaultFontSize=32",
                        "minimumFontSize=12", "minimumFontSize=16"]) {
  const browser = await chromium.launch({
    ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" }),
    args: ["--blink-settings=" + settings]
  });
  try {
    // Fail if this Chrome build ignored the font setting under test.
    const probe = await browser.newPage();
    await probe.setContent('<span style="font-size:1px">x</span>');
    const fonts = await probe.evaluate(() => [document.documentElement, document.body.firstElementChild]
      .map(el => el && parseFloat(getComputedStyle(el).fontSize)));
    await probe.close();
    const size = Number(settings.split("=")[1]);
    assert.deepEqual(fonts, settings.startsWith("minimum") ? [16, size] : [size, 1], settings);
    for (const prefix of ["/", "/vi/"]) {
      const vi = prefix === "/vi/";
      const page = await browser.newPage({ locale: vi ? "vi-VN" : "en-US", isMobile: true, hasTouch: true,
        permissions: ["clipboard-read", "clipboard-write"], serviceWorkers: "block" });
      page.setDefaultTimeout(8000);
      const errors = /** @type {string[]} */ ([]);
      page.on("pageerror", error => errors.push(error.message));
      await page.route("**/*", route => {
        const url = new URL(route.request().url());
        if (url.origin !== origin) {
          errors.push(url.origin);
          return route.abort();
        }
        const path = "dist" + url.pathname + (url.pathname.endsWith("/") ? "index.html" : "");
        return route.fulfill({ path, headers });
      });
      const sizes = settings.startsWith("minimum") ? [[320,568],[390,844]] :
        [[320,568],[390,844],[568,320],[915,412]];
      for (const [width, height] of sizes) {
        await page.setViewportSize({ width, height });
        for (const slug of ["", "projects/", "domains/"]) {
          const label = [settings, width, prefix + slug].join(" ");
          await page.goto(origin + prefix + slug);
          await checkLayout(page, label);
          if (!slug) await checkMenu(page, prefix);
          if (slug !== "domains/") await checkComparison(page, label);
          if (settings === "defaultFontSize=16" && width === 390 && slug === "projects/") {
            await checkCleaner(page, vi);
          }
        }
      }
      assert.deepEqual(errors, []);
      await page.context().close();
    }
    console.log("PASS · " + settings);
  } finally {
    await browser.close();
  }
}
console.log("PASS · " + layouts + " layouts, " + comparisons + " comparisons and " + pastes + " paste tests.");
