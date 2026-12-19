import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://khaibuilds.com",
  output: "static",
  redirects: {
    "/services/android-apps": "/services/",
    "/vi/services/android-apps": "/vi/services/"
  },
  i18n: {
    defaultLocale: "en",
    locales: ["en", "vi"],
    routing: { prefixDefaultLocale: false }
  },
  build: { format: "directory" }
});
