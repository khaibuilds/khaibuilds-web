// Inspect the generated markup independently of the catalogue data and mail helpers.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parse, TEXT_NODE, ELEMENT_NODE } from "ultrahtml";
import { querySelectorAll as all } from "ultrahtml/selector";

const collaboration = ["x99.vn", "buiduong.com", "cayduong.com", "phunghiep.com", "datchinhrong.com", "datchinhrong.vn"];
const acquisition = [
  "1368x.com", "onymid.com", "onymiq.com", "onymai.com", "trueonym.com", "qkmatrix.com",
  "chipletoptics.com", "xpuoptics.com", "awbiq.com", "uldid.com", "eblapi.com", "dockturn.com",
  "teurate.com", "teusync.com", "dockcycle.com", "trailermetric.com"
];

/** @param {import("ultrahtml").Node} root @param {string} selector */
function one(root, selector) {
  const matches = all(root, selector);
  assert.equal(matches.length, 1, "Expected one " + selector);
  const node = matches[0];
  assert(node.type === ELEMENT_NODE);
  return node;
}

/** @param {import("ultrahtml").Node} node @returns {string[]} */
function textParts(node) {
  if (node.type === TEXT_NODE) return [node.value.replace(/\s+/gu, " ").trim()].filter(Boolean);
  return node.type === ELEMENT_NODE ? node.children.flatMap(textParts) : [];
}

/** @param {import("ultrahtml").Node} node */
const text = node => textParts(node).join(" ");

/** @param {import("ultrahtml").ElementNode} link */
function mail(link) {
  const href = link.attributes.href;
  assert(href?.startsWith("mailto:"), "Expected a domain mailto link");
  const url = new URL(href.replaceAll("&amp;", "&"));
  assert.equal(url.pathname, "hi@khaibuilds.com");
  assert.deepEqual([...url.searchParams.keys()].sort(), ["body", "subject"]);
  return { subject: url.searchParams.get("subject") ?? "", body: url.searchParams.get("body") ?? "" };
}

/** @param {string} html @param {boolean} vi */
function check(html, vi) {
  const doc = parse(html);
  assert.equal(one(doc, 'meta[name="robots"]').attributes.content, "index,follow");
  assert(!html.includes("https://www.sedo.com"));
  const group = one(doc, 'section[aria-labelledby="collaboration-title"]');
  const sale = one(doc, 'section[aria-labelledby="acquisition-title"]');
  const title = vi ? "Ưu tiên hợp tác khai thác" : "Collaboration opportunities";
  assert.equal(text(one(group, "#collaboration-title")), title);
  assert.equal(text(one(sale, "#acquisition-title")), vi ? "Ưu tiên cho thuê hoặc chuyển nhượng" : "Domains available for lease or transfer");

  // Require the actual group even if the template adds scoped attributes.
  const names = one(group, "ul.collaboration-names");
  assert.deepEqual(all(names, "li.collaboration-name").map(n => text(n).trim()), collaboration);
  assert.equal(all(names, "li").length, 6);
  assert.equal(all(group, "a").length, 1);
  assert.equal(all(group, ".collaboration-card").length + all(group, ".domain-status").length, 0, "Unexpected collaboration detail");
  // Account for every text node, including bare text and unclassed siblings.
  // Checking only known descriptions or the six list items misses other copy.
  assert.deepEqual(textParts(group), [
    vi ? "01 / Hợp tác" : "01 / Collaboration", title,
    vi ? "6 tên miền" : "6 domain names", ...collaboration,
    vi ? "Soạn email hợp tác" : "Email a domain proposal", "↗"
  ], "Unexpected collaboration text");
  const shared = mail(one(group, "a.collaboration-inquiry"));
  assert.equal(shared.subject, vi ? "KhaiBuilds — Đề xuất hợp tác tên miền" : "KhaiBuilds — Domain collaboration proposal");
  assert.equal(shared.body, vi
    ? "Chào Khải,\n\nTên miền tôi quan tâm…\nMục đích sử dụng…\nĐề xuất của tôi…"
    : "Hi Khai,\n\nDomain name…\nIntended use…\nMy proposal…");

  const cards = all(sale, "article.sale-card");
  assert.equal(cards.length, 16);
  assert.equal(all(sale, "a").length, 16);
  const found = cards.map(card => {
    const domain = text(one(card, "h4")).trim();
    const link = one(card, "a.domain-action");
    assert.equal(link.attributes["aria-label"], (vi ? "Liên hệ: " : "Inquire: ") + domain);
    const { subject, body } = mail(link);
    const topic = vi ? "Cho thuê hoặc chuyển nhượng" : "Lease or Transfer";
    assert.equal(subject, "KhaiBuilds — " + topic + " — " + domain);
    assert(body.includes((vi ? "Tôi muốn trao đổi về " : "I'd like to inquire about ") + domain + "."), "Wrong domain in draft for " + domain);
    return domain;
  });
  assert.deepEqual(found.sort(), [...acquisition].sort());
}

for (const vi of [false, true]) {
  const html = readFileSync(vi ? "dist/vi/domains/index.html" : "dist/domains/index.html", "utf8");
  check(html, vi);
  // Negative controls only affect copies in memory. The generic footer email stays intact.
  const extra = html.replace(/(<section\b[^>]*aria-labelledby="collaboration-title"[^>]*>)/,
    '$1<p class="domain-status">Everyday people</p>');
  assert.throws(() => check(extra, vi), /Unexpected collaboration detail/);
  const summary = vi ? "Ký ức, địa phương và ý tưởng cộng đồng gắn với Cây Dương."
    : "Local history, places and community ideas connected to Cây Dương.";
  const plain = html.replace(/<h3\b[^>]*id="collaboration-title"[^>]*>[^<]*<\/h3>/, "$&<p>" + summary + "</p>");
  const nested = html.replace(/<a\b[^>]*class="domain-action collaboration-inquiry"[^>]*>/, "$&<span>Extra</span>");
  const bare = html.replace(/<ul\b[^>]*class="collaboration-names"[^>]*>/, "$&Extra");
  for (const altered of [plain, nested, bare]) {
    assert.notEqual(altered, html);
    assert.throws(() => check(altered, vi), /Unexpected collaboration text/);
  }
  const replaced = html.replace(/(<a\b[^>]*class="domain-action[^"]*"[^>]*href=")mailto:[^"]+"/g, '$1/contact/"');
  assert.equal((replaced.match(/class="domain-action[^"]*"[^>]*href="\/contact\/"/g) || []).length, 17);
  assert.throws(() => check(replaced, vi), /Expected a domain mailto link/);
  const missingOne = html.replace(/(<a\b[^>]*class="domain-action"[^>]*href=")mailto:[^"]+"/, '$1/contact/"');
  assert.throws(() => check(missingOne, vi), /Expected a domain mailto link/);
}
console.log("PASS · Domain catalogue, 34 localized email actions and 12 negative controls.");
