# KhaiBuilds

Khai Bui’s independent freelance website, built with Astro and TypeScript. The site covers website repairs, browser tools, static site updates and web QA. English is at [khaibuilds.com](https://khaibuilds.com/) and Vietnamese at [khaibuilds.com/vi/](https://khaibuilds.com/vi/).

## Explore the site

The [interactive examples](https://khaibuilds.com/projects/) demonstrate a list cleaner and a before-and-after fix for clipped text on mobile. Both run locally in the browser. The examples use sample data and make no client claims.

- `src/lib/copy.ts` and `src/data/services.ts` contain the English and Vietnamese pages and service scope.
- `src/components/Examples.astro` and `LayoutDemo.astro` render the examples. CSS powers the layout comparison. The list cleaner uses `public/lang.js`.
- `src/data/domains.ts` holds the separately curated domain listings.
- [Implementation notes](docs/khaibuilds-web-case-study.md) explain the choices and checks.

## Run locally

Use Node.js 22.23.4 as pinned in `.node-version`.

```sh
npm ci
npm run check
npm run build
npm test
npm run test:browser
npm run dev
```

`npm test` inspects the generated `dist/` directory, including localized domain inquiries and deliberately broken copies in memory. `npm run test:browser` uses an installed Google Chrome or a Chromium executable specified by `CHROME_PATH`. It serves the local build through Playwright request interception and checks mobile layouts, font settings and paste behavior with sample data. CI runs both suites and checks dependency advisories, Git attribution, source cleanliness and the static output allowlist. Approval and verification of a production release are separate steps.

## Attribution

The English and Vietnamese social cards show the profile example rendered on this site. Manrope is served locally under the [SIL Open Font License](public/manrope-license.txt). Third-party components keep their own licenses. No repository-wide open-source license is granted.

Contact [hi@khaibuilds.com](mailto:hi@khaibuilds.com).
