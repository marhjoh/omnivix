import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// What each folder in src/ may import from the rest of src/. A file name allows only that file.
const SRC_IMPORTS = {
  lib: [],
  ui: ["lib"],
  theme: ["lib"],
  images: ["lib"],
  api: ["lib"],
  server: ["lib"],
  icons: ["lib", "api"],
  github: ["lib", "api", "server"],
  feeds: ["lib", "api", "server"],
  // The settings types come from the schemas, which live with the templates.
  banner: ["lib", "theme", "images", "icons", "github/types.ts", "templates/sharedSchemas.ts"],
  templates: ["lib", "theme", "icons", "server", "github", "feeds", "banner"],
  settings: ["lib", "theme", "icons", "images", "github", "feeds", "banner", "templates"],
  analytics: ["lib", "server", "github", "templates", "settings", "api/apiError.ts"],
  export: [
    "lib",
    "theme",
    "icons",
    "images",
    "api",
    "server",
    "github",
    "feeds",
    "banner",
    "templates",
    "settings",
    "analytics",
  ],
  site: ["lib", "ui", "theme", "icons", "templates"],
  // The studio sends the export API's request body.
  studio: [
    "lib",
    "ui",
    "theme",
    "icons",
    "images",
    "api",
    "github",
    "feeds",
    "banner",
    "templates",
    "settings",
    "export/request.ts",
  ],
  admin: ["lib", "ui", "server", "banner", "templates", "analytics", "api/apiError.ts"],
  landing: ["lib", "ui", "icons", "images", "github", "banner", "templates", "settings"],
  "error-pages": ["lib", "ui", "banner", "site"],
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/**/*.{ts,tsx}"],
    // A test may build its input with anything.
    ignores: ["**/*.test.{ts,tsx}"],
    rules: {
      "import/no-restricted-paths": [
        "error",
        {
          zones: [
            { target: "./src", from: "./app", message: "src/ never imports app/." },
            ...Object.entries(SRC_IMPORTS).map(([folder, allowed]) => ({
              target: `./src/${folder}`,
              from: "./src",
              except: [folder, ...allowed].map((path) => `./${path}`),
              message: `src/${folder} can't import this. See SRC_IMPORTS in eslint.config.mjs.`,
            })),
          ],
        },
      ],
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);

export default eslintConfig;
