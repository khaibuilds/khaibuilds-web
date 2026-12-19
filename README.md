# KhaiBuilds

Khai Bui’s independent freelance website, built with Astro and TypeScript. The site covers website repairs, browser tools, static site updates and web QA. English is at [khaibuilds.com](https://khaibuilds.com/) and Vietnamese at [khaibuilds.com/vi/](https://khaibuilds.com/vi/).

## Explore the site

The [interactive examples](https://khaibuilds.com/projects/) demonstrate a list cleaner and a responsive illustration. Both run locally in the browser. The examples use sample data and make no client claims.

- `src/lib/copy.ts` and `src/data/services.ts` contain the English and Vietnamese pages and service scope.
- `src/components/Examples.astro` and `Landscape.astro` render the examples. `public/lang.js` adds the interactions.
- `src/data/domains.ts` holds the separately curated domain listings.
- [Implementation notes](docs/khaibuilds-web-case-study.md) explain the choices and checks.

## Run locally

Use Node.js 22.23.4 as pinned in `.node-version`.

```sh
npm ci
npm run check
npm run build
npm test
npm run dev
```

`npm test` inspects the generated `dist/` directory. CI additionally checks dependency advisories, Git attribution, source cleanliness, the static output allowlist and domain inquiries. Approval and verification of a production release are separate steps.

## Attribution

The river scene is an AI-generated illustration. Manrope is served locally under the [SIL Open Font License](public/manrope-license.txt). Third-party components keep their own licenses. No repository-wide open-source license is granted.

Contact [hi@khaibuilds.com](mailto:hi@khaibuilds.com).
