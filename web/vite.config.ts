import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

function contractComment(): Plugin {
  return {
    name: "contract-comment",
    apply: "build",
    closeBundle: () => {
      const root = import.meta.dirname;
      const source = readFileSync(resolve(root, "index.html"), "utf8");
      const match = source.match(/<!--![\s\S]*?-->/);
      if (!match) return;
      const distPath = resolve(root, "dist", "index.html");
      const html = readFileSync(distPath, "utf8");
      if (html.includes("e5635bee")) return;
      const rootEl = '<div id="root"></div>';
      writeFileSync(distPath, html.replace(rootEl, `${match[0]}\n    ${rootEl}`));
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), contractComment()],
});
