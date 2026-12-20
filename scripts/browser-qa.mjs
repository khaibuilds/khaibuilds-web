// Run against dist in an isolated browser. No live host or mail client is used.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "playwright-core";

/** @typedef {import("playwright-core").Page} Page */
const origin = "https://khaibuilds.test";
const policy = readFileSync("dist/_headers", "utf8").match(/Content-Security-Policy: (.*)/)?.[1];
assert(policy);
const headers = { "Content-Security-Policy": policy };
let layouts = 0, comparisons = 0, pastes = 0, histories = 0, headersChecked = 0;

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

/** @param {Page} page @param {string} prefix @param {string} settings */
async function checkWideHeader(page, prefix, settings) {
  for (const width of [880, 881, 915, 932, 1024, 1280]) {
    await page.setViewportSize({ width, height: width === 932 ? 430 : 360 });
    const label = [settings, width, prefix].join(" ");
    await checkLayout(page, label);
    const metrics = await page.locator("header").evaluate(header => {
      const contact = header.querySelector(".action-button");
      if (!contact?.firstChild) return null;
      const label = document.createRange();
      label.selectNodeContents(contact.firstChild);
      const rect = contact.getBoundingClientRect();
      const target = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
      return { lines: label.getClientRects().length, height: header.clientHeight,
        accessible: rect.height >= 44 && contact.contains(target) && contact.scrollWidth <= contact.clientWidth + 1 };
    });
    assert(metrics?.accessible && metrics.lines === 1 && metrics.height <= 120,
      label + " " + JSON.stringify(metrics));
    if (width === 932) await checkMenu(page, prefix);
    headersChecked++;
  }
}

/** @param {Page} page */
async function checkResetHistory(page) {
  const source = page.locator("#source-list"), result = page.locator("#clean-list");
  const copy = page.locator("#copy-list"), reset = page.locator("#reset-list");
  const sample = await source.inputValue(), cleanSample = await result.inputValue();
  const item = "My note\nY\nY", next = "Project B\nNew client";
  const overflow = "x".repeat(19997) + "\nEND";
  /** @param {string} value */
  async function paste(value) {
    await page.evaluate(text => navigator.clipboard.writeText(text), value);
    await source.press("Control+a");
    await source.press("Control+v");
    assert.equal(await source.inputValue(), value);
  }
  /** @param {string} expected */
  async function copied(expected) {
    await page.evaluate(() => navigator.clipboard.writeText("untouched"));
    await copy.tap();
    await page.waitForFunction(() => /Đã chép|Result copied/.test(document.querySelector("#list-status")?.textContent ?? ""));
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), expected);
  }
  for (const edits of [[item], [item, next], [overflow]]) {
    for (const edit of edits) await paste(edit);
    assert.equal(await copy.isDisabled(), edits.includes(overflow));
    await reset.tap();
    assert.equal(await source.count(), 1);
    assert(await source.evaluate(el => document.activeElement === el &&
      el instanceof HTMLTextAreaElement && el.selectionStart === el.selectionEnd && el.labels?.length === 1));
    for (const key of ["Control+z", "Control+Shift+z", "Control+z"]) {
      await page.keyboard.press(key);
      assert.equal(await source.inputValue(), sample, "History crossed the reset boundary");
      assert.equal(await result.inputValue(), cleanSample);
      assert.equal(await source.getAttribute("aria-invalid"), "false");
      assert(await copy.isEnabled() && await page.locator("#list-error").isHidden());
    }
    await copied(cleanSample);
    // History must still work normally for new edits after a reset.
    await paste(item);
    await source.press("Control+z");
    assert.equal(await source.inputValue(), sample);
    await source.press("Control+Shift+z");
    assert.equal(await source.inputValue(), item);
    await copied("My note\nY");
    await reset.tap();
    histories++;
  }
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

/** @param {Page} page @param {string} prefix */
async function checkMenuScroll(page, prefix) {
  const touch = await page.context().newCDPSession(page);
  const menu = page.locator(".mobile-links");
  const toggle = page.locator(".mobile-nav summary");
  // Pause before lifting the finger so the next gesture starts without momentum.
  /** @param {number} x @param {number} from @param {number} to */
  async function swipe(x, from, to) {
    for (let i = 0; i <= 8; i++) {
      await touch.send("Input.dispatchTouchEvent", {
        type: i ? "touchMove" : "touchStart",
        touchPoints: [{ x, y: from + (to - from) * i / 8 }]
      });
      await page.waitForTimeout(16);
    }
    await page.waitForTimeout(180);
    await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await page.waitForTimeout(150);
  }
  try {
    await page.setViewportSize({ width: 844, height: 390 });
    await page.goto(origin + prefix);
    await page.evaluate(async () => { await document.fonts.ready; scrollTo(0, 12); });
    await toggle.tap();
    const start = await page.evaluate(() => scrollY);
    assert(start > 0, "Leave room to detect page scrolling at the top");
    const bounds = await menu.boundingBox();
    assert(bounds && bounds.height > 120);
    const x = bounds.x + bounds.width / 2, top = bounds.y + 30, bottom = bounds.y + bounds.height - 30;
    const checkPage = async () => {
      assert.equal(await page.evaluate(() => scrollY), start, prefix + " menu scrolled the page");
      assert(await toggle.evaluate(el => {
        const r = el.getBoundingClientRect();
        return r.top >= 0 && el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
      }), "Menu toggle must stay reachable");
    };
    const position = () => menu.evaluate(el => el.scrollTop);
    const max = await menu.evaluate(el => el.scrollHeight - el.clientHeight);
    assert(max > 0);
    await swipe(x, top, bottom);
    await checkPage();
    assert.equal(await position(), 0);
    for (let i = 0; i < 8 && await position() < max - 1; i++) {
      await swipe(x, bottom, top);
      await checkPage();
    }
    assert(await position() >= max - 1, "Menu should scroll internally");
    await swipe(x, bottom, top);
    await checkPage();
    assert(await position() >= max - 1);
    await toggle.tap();
    assert(await menu.isHidden());
    await swipe(x, bottom, top);
    assert(await page.evaluate(() => scrollY) > start, "Page must scroll after closing");
    await page.evaluate(() => scrollTo(0, 0));
    await toggle.tap();
    await menu.evaluate(el => { el.scrollTop = el.scrollHeight; });
    await swipe(x, bottom, top);
    assert.equal(await page.evaluate(() => scrollY), 0);
    await page.locator(".mobile-contact").tap();
    await page.waitForURL(origin + prefix + "contact/");
    console.log("PASS · menu scroll boundaries and contact " + prefix);
  } finally {
    await touch.detach();
  }
}

const menuSettings = "defaultFontSize=32,minimumFontSize=32";
for (const settings of ["defaultFontSize=16", "defaultFontSize=20", "defaultFontSize=24", "defaultFontSize=32",
                        "minimumFontSize=12", "minimumFontSize=16", "minimumFontSize=20",
                        "minimumFontSize=24", "minimumFontSize=32", menuSettings]) {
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
    const prefs = new URLSearchParams(settings.replaceAll(",", "&"));
    const size = Number(prefs.get("minimumFontSize") || 1);
    const normal = Number(prefs.get("defaultFontSize") || 16);
    assert.deepEqual(fonts, [Math.max(normal, size), size], settings);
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
      const wideOnly = settings.startsWith("minimum") && size >= 20;
      if (wideOnly || settings === "defaultFontSize=16") {
        await page.goto(origin + prefix);
        await checkWideHeader(page, prefix, settings);
      }
      const sizes = wideOnly || settings === menuSettings ? [] : settings.startsWith("minimum") ? [[320,568],[390,844]] :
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
            await checkResetHistory(page);
            await checkCleaner(page, vi);
          }
        }
      }
      if (settings === menuSettings || settings === "defaultFontSize=16") await checkMenuScroll(page, prefix);
      assert.deepEqual(errors, []);
      await page.context().close();
    }
    console.log("PASS · " + settings);
  } finally {
    await browser.close();
  }
}
console.log("PASS · " + layouts + " layouts (including " + headersChecked + " wide headers), " +
  comparisons + " comparisons, " + pastes + " paste tests and " + histories + " reset histories.");
