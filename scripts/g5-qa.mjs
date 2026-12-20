// Node-only static artifact verifier, executed by CI after the Foundation build.
// @ts-nocheck
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, relative } from "node:path";

const dist = "dist";
const site = "https://khaibuilds.com";
const routes = [
  "", "services", "projects", "domains", "about", "collaborate", "contact",
  "services/website-bug-fixes", "services/javascript-tools",
  "services/static-site-maintenance", "services/personal-websites", "services/website-qa"
];
const drafts = ["privacy", "terms"];
const languages = ["", "vi/"];
const read = path => readFileSync(path, "utf8");
function allFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(item => {
    const path = join(dir, item.name);
    return item.isDirectory() ? allFiles(path) : [path];
  });
}
const fileFor = pathname => join(dist, pathname.endsWith("/") ? pathname + "index.html" : pathname);
const expectedPages = new Set();
const expectedSitemap = new Set();
const inboundAnchorLinks = new Set();

for (const prefix of languages) {
  for (const route of [...routes, ...drafts]) {
    const path = "/" + prefix + (route ? route + "/" : "");
    const url = site + path;
    const file = fileFor(path);
    expectedPages.add(relative(dist, file).replaceAll("\\", "/"));
    assert(existsSync(file), "Missing generated page: " + path);
    const html = read(file);
    const isDraft = drafts.includes(route);
    const lang = prefix ? "vi" : "en";
    if (!isDraft) expectedSitemap.add(url);
    assert(html.includes('<html lang="' + lang + '"'), "Wrong lang: " + path);
    assert.equal((html.match(/<h1\b/g) || []).length, 1, "Wrong h1 count: " + path);
    assert(html.includes('name="viewport"'), "Missing viewport: " + path);
    const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
    assert(description && description.length >= 35, "Missing/short description: " + path);
    assert(html.includes('<link rel="canonical" href="' + url + '"'), "Wrong canonical: " + path);
    assert(html.includes('name="robots" content="' + (isDraft ? 'noindex,follow' : 'index,follow') + '"'), "Wrong robots: " + path);
    for (const [language, pfx] of [["en", ""], ["vi", "vi/"]]) {
      const alternate = site + "/" + pfx + (route ? route + "/" : "");
      assert(html.includes('hreflang="' + language + '" href="' + alternate + '"'), "Missing alternate " + language + ": " + path);
    }
    assert(html.includes('href="#main"') && html.includes('id="main"'), "Broken skip link: " + path);
    assert(html.includes("<header") && html.includes("<footer"), "Missing landmarks: " + path);
    for (const match of html.matchAll(/\bhref="([^"]+)"/g)) {
      const href = match[1].replaceAll("&amp;", "&");
      if (href.startsWith("#")) {
        if (href.length > 1) assert(html.includes('id="' + href.slice(1) + '"'), "Broken anchor: " + path + " -> " + href);
        continue;
      }
      if (href.startsWith("mailto:") || href.startsWith("tel:")) continue;
      if (/^https?:\/\//.test(href) && !href.startsWith(site)) continue;
      if (!href.startsWith("/") && !href.startsWith(site)) continue;
      const pathname = new URL(href, site).pathname;
      assert(existsSync(fileFor(pathname)), "Broken local link: " + path + " -> " + href);
    }
    for (const match of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
      const href = match[1].replaceAll("&amp;", "&");
      if (href.startsWith("/") || href.startsWith(site)) {
        const pathname = new URL(href, site).pathname;
        if (pathname !== path) inboundAnchorLinks.add(pathname);
      }
    }
    if (route.startsWith("services/")) {
      const mobileNav = html.split('class="mobile-links"')[1]?.split("</nav>")[0] || "";
      assert(mobileNav.includes('href="/' + prefix + 'services/" aria-current="true"'),
        "Missing parent service state in mobile nav: " + path);
      assert(mobileNav.includes('href="' + path + '" aria-current="page"'),
        "Missing active service sublink state in mobile nav: " + path);
    }
    for (const a of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) {
      assert(/rel="[^"]*noopener[^"]*"/.test(a[0]) && /rel="[^"]*noreferrer[^"]*"/.test(a[0]),
        "Unsafe external new-tab link: " + path);
    }
    assert(html.includes('property="og:url" content="' + url + '"'), "Inconsistent social URL " + path);
    assert(html.includes('property="og:image" content="' + site + '/khai-builds-' + lang + '.png"'), "Missing image " + path);
    assert(html.includes('hreflang="x-default" href="' + site + '/' + (route ? route + '/' : '') + '"'), "Wrong default locale " + path);
    assert.equal((html.match(/<footer\b/g) || []).length, 1, "Expected a single footer " + path);
    assert(!/<form\b|portfolio-(pending|empty)|Android|Google Play/i.test(html), "Retired content " + path);
    for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const target = new URL(m[1],site);
      if (target.protocol === "mailto:") assert.equal(target.pathname,"hi@khaibuilds.com");
      else if (target.origin !== site) assert.equal(target.href,"https://github.com/khaibuilds");
      else assert(existsSync(fileFor(target.pathname)), "Missing file " + m[1]);
    }
    for (const link of ["services","projects","about","contact","domains"]) {
      const header = html.split("</header>")[0];
      assert(header.includes('href="/' + prefix + link + '/"'), "Missing primary link " + link);
    }
    if (route.startsWith("services/")) {
      assert(html.includes('class="scope"') && html.includes('mailto:hi@khaibuilds.com?subject='), "Missing service detail " + path);
      assert(html.includes(prefix ? "Thường bao gồm" : "Typically included"));
    }
  }
}

for (const prefix of languages) {
  for (const route of [...routes, ...drafts]) {
    const path = "/" + prefix + (route ? route + "/" : "");
    assert(inboundAnchorLinks.has(path), "Orphan route with no inbound anchor link: " + path);
  }
}

for (const prefix of languages) {
  const legacy = prefix + "services/android-apps/index.html";
  const redirect = read(join(dist,legacy));
  assert(redirect.includes('content="0;url=/' + prefix + 'services/"') && redirect.includes('content="noindex"'));
  expectedPages.add(legacy);
}
const pages = allFiles(dist).filter(file => file.endsWith("/index.html"))
  .map(file => relative(dist, file).replaceAll("\\", "/"));
assert.deepEqual(pages.sort(), [...expectedPages].sort(), "Unexpected HTML routes");
const sitemap = read(join(dist, "sitemap.xml"));
const entries = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
assert.equal(entries.length, new Set(entries).size, "Duplicate sitemap entries");
assert.deepEqual(entries.sort(), [...expectedSitemap].sort(), "Sitemap must match all indexable routes exactly");
for (const asset of ["favicon.svg", "robots.txt", "lang.js", "_headers"]) {
  assert(existsSync(join(dist, asset)), "Missing asset: " + asset);
}
const headers = read(join(dist, "_headers"));
for (const key of ["Content-Security-Policy:", "X-Content-Type-Options:", "Referrer-Policy:", "Permissions-Policy:"]) {
  assert(headers.includes(key), "Missing security header: " + key);
}
for (const prefix of languages) {
  const home = read(join(dist, prefix + "index.html"));
  const work = read(join(dist, prefix + "projects/index.html"));
  const contact = read(join(dist, prefix + "contact/index.html"));
  const hub = read(join(dist,prefix + "services/index.html"));
  const about = read(join(dist,prefix + "about/index.html"));
  assert(about.includes("Khai Bui") && about.includes("UTC+7"));
  assert(home.includes(prefix ? "Tôi sửa website." : "I fix websites."));
  assert(home.includes('href="/' + prefix + 'projects/"'));
  assert(work.includes('id="source-list"') && work.includes('id="clean-list"'));
  const image = readFileSync(join(dist, prefix ? "khai-builds-vi.png" : "khai-builds-en.png"));
  assert.equal(image.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  assert.deepEqual([image.readUInt32BE(16), image.readUInt32BE(20)], [1200, 630]);
  for (const html of [home, work]) {
    const demo = html.split('class="fix-demo"')[1]?.split("</figure>")[0];
    assert(demo, "Missing mobile layout example " + prefix);
    assert.equal((demo.match(/name="layout-demo"/g) || []).length, 2);
    assert(demo.includes('value="before"') && demo.includes('value="after" checked'));
    assert(demo.includes("flex-wrap:") && demo.includes(">nowrap<") && demo.includes(">wrap<"));
    for (const skill of ["HTML", "CSS", "JavaScript", "QA"]) {
      assert(demo.includes(">" + skill + "</li>"), "Missing skill " + skill);
    }
  }
  assert(!home.includes('id="process-title"'));
  assert.equal((hub.match(/class="step"/g) || []).length, 3);
  assert(hub.indexOf('id="services-title"') < hub.indexOf('id="process-title"'));
  assert(hub.indexOf('id="process-title"') < hub.indexOf('id="end-title"'));
  for (const html of [hub,home]) {
    const cards = html.split('class="services"')[1]?.split("</section>")[0];
    assert.equal((cards?.match(/class="service"/g)||[]).length,4);
    for (const slug of ["website-bug-fixes","javascript-tools","static-site-maintenance","website-qa"]) {
      assert(cards.includes('href="/' + prefix + 'services/' + slug + '/"'));
    }
  }
  assert(hub.includes('class="other"'));
  const personal = read(join(dist,prefix + "services/personal-websites/index.html"));
  assert(personal.includes(prefix ? "Thiết kế giao diện tùy biến" : "Custom visual design without an agreed reference"));
  assert(contact.includes("data-copy-email=") && contact.includes("mailto:hi@khaibuilds.com"));
  assert(home.includes("mailto:hi@khaibuilds.com?subject="));
  for (const legalRoute of drafts) {
    const html = read(join(dist, prefix + legalRoute + "/index.html"));
    assert(!html.includes("· draft") && !html.includes("· bản nháp"));
  }
}
const fallback = read(join(dist,"404.html"));
for (const marker of ["Page not found","Không tìm thấy trang","noindex,follow",'href="/vi/"','href="/"']) assert(fallback.includes(marker));
assert(read(join(dist,"robots.txt")).includes("Allow: /") && !read(join(dist,"robots.txt")).includes("Disallow: /"));
for (const file of allFiles(dist).filter(path => !/\.(webp|png|woff2)$/.test(path))) {
  const text = read(file).normalize("NFKC").replace(/&#(?:215|x0*d7);|&times;|%C3%97/gi,"×");
  assert(!/9\s*[x×✕]\s*9/i.test(text), "Unrelated identity in public output " + file);
}
const css = allFiles(dist).filter(file=>file.endsWith(".css")).map(read).join("\n");
assert(!css.includes("data:font"), "Font would be blocked by the site policy");
assert(css.includes(".mobile-sublink") && css.includes("min-height:44px"));
assert(/\.skills[^{]*\{[^}]*flex-wrap:wrap/.test(css), "Missing default wrapping for the example");
assert(/:has\(\[value="?before"?\]:checked\)[^{]*\.skills[^{]*\{[^}]*flex-wrap:nowrap/.test(css),
  "Missing CSS for the Before radio control");
const langJS = read(join(dist,"lang.js"));
for (const marker of ["navigator.clipboard.writeText","localStorage","sessionStorage","source-list","reset-list"]) assert(langJS.includes(marker));
console.log("PASS · " + (pages.length - 2) + " bilingual pages, 2 redirects, 404, " + entries.length + " indexable URLs, navigation, identity, assets and contact.");
