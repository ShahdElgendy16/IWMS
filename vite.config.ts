import { defineConfig } from "vite";
import path from "path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";

function figmaAssetResolver() {
  return {
    name: "figma-asset-resolver",
    resolveId(id) {
      if (id.startsWith("figma:asset/")) {
        const filename = id.replace("figma:asset/", "");
        return path.resolve(__dirname, "src/assets", filename);
      }
    },
  };
}

// Some imports use lowercase "sales" while the folder is "Sales".
// That works on case-insensitive filesystems but breaks Linux builds
// (e.g. Vercel), so rewrite those specifiers before resolution.
function salesCaseFix() {
  return {
    name: "sales-case-fix",
    enforce: "pre",
    async resolveId(id, importer) {
      if (importer && id.includes("/sales/")) {
        const fixed = id.replace("/sales/", "/Sales/");
        const resolved = await this.resolve(fixed, importer, { skipSelf: true });
        if (resolved) return resolved.id;
      }
    },
  };
}

export default defineConfig({
  plugins: [
    salesCaseFix(),
    figmaAssetResolver(),
    // The React and Tailwind plugins are both required for Make, even if
    // Tailwind is not being actively used – do not remove them
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      // Alias @ to the src directory
      "@": path.resolve(__dirname, "./src"),
    },
  },
  // File types to support raw imports. Never add .css, .tsx, or .ts files to this.
  assetsInclude: ["**/*.svg", "**/*.csv"],
});
