# Building a bilingual freelance website

The goal is to explain a service in two languages and let visitors try a small example before contacting Khai Bui.

## Design choices

- Astro generates a static page per route. Each language switch preserves the page, with English as the default. An optional suggestion uses the browser language without forcing a redirect.
- Service pages describe the deliverable and exclusions. Domain inquiries have a separate catalogue. The retired mobile app paths forward to the matching service catalogue.
- Each example runs inside the page. The list cleaner writes text into a read-only field. The mobile example switches the CSS flex wrapping of the skill list and updates the highlighted line of code.
- Navigation, email links and the CSS comparison work without JavaScript. The copy button, line cleaner and language suggestion appear only when their scripts are available.
- The contact links open an editable draft in the visitor’s mail application. The site has no submission endpoint.

## Checks

Run the commands in the [README](../README.md). The static test checks public routes, local links, metadata, language pairs, contact destinations, external links, the sitemap and legacy redirects. The [workflow](../.github/workflows/ci.yml) also runs a pinned static verifier, the public-history check and the domain inventory checks.

Manrope is limited to the Latin, extended Latin and Vietnamese subsets. All font files are served from this site. The SVGO dependency pins css-what 8.1.0 pending an upstream update. Check CSS selector handling when changing that override.

Before release, verify the exact commit in the preview. Exercise both languages, menu focus, clipboard denial, manual contact, the interactive examples and narrow screens. Check the deployment separately after approval. Browser checks cannot confirm that mail reaches an inbox.
