import { defineManifest } from "@crxjs/vite-plugin";

export default defineManifest({
  manifest_version: 3,
  name: "WordlyAI — Word Counter & Free AI Writing Enhancer",
  short_name: "WordlyAI",
  version: "1.0.0",
  description: "All-in-one word & character counter with AI writing, grammar, SEO enhancer, readability, and text rewriting.",
  icons: {
    16: "image.png",
    32: "image.png",
    48: "image.png",
    128: "image.png",
  },
  action: {
    default_popup: "index.html",
    default_title: "WordlyAI — Word Counter & AI Enhancer"
  },
  background: {
    service_worker: "src/background.js",
    type: "module",
  },
  content_scripts: [
    {
      matches: ["<all_urls>"],
      js: ["src/contentScript.jsx"],
    },
  ],
  permissions: ["storage", "scripting", "activeTab", "offscreen", "tabs"],
  web_accessible_resources: [
    {
      resources: ["offscreen.html", "models/*", "models/**/*"],
      matches: ["<all_urls>"],
    },
  ],
  content_security_policy: {
    extension_pages: "script-src 'self' 'wasm-unsafe-eval'; object-src 'self';"
  }
});
