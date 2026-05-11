import JSZip from "jszip";

const TEXT_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".py",
  ".go",
  ".java",
  ".rs",
  ".php",
  ".json",
  ".env",
  ".md",
  ".yml",
  ".yaml",
  ".toml",
  ".html",
  ".css",
  ".sql",
]);

function extname(path: string): string {
  const i = path.lastIndexOf(".");
  return i >= 0 ? path.slice(i).toLowerCase() : "";
}

function shouldSkipPath(path: string): boolean {
  const p = path.replace(/\\/g, "/").toLowerCase();
  if (p.includes("node_modules/")) return true;
  if (p.includes(".git/")) return true;
  if (p.includes("dist/") || p.includes("build/")) return true;
  if (p.endsWith(".png") || p.endsWith(".jpg") || p.endsWith(".gif")) return true;
  if (p.endsWith(".woff") || p.endsWith(".woff2")) return true;
  return false;
}

export type SourceFile = { path: string; content: string };

export async function zipToSourceFiles(file: File): Promise<SourceFile[]> {
  const zip = await JSZip.loadAsync(file);
  const out: SourceFile[] = [];

  await Promise.all(
    Object.keys(zip.files).map(async (name) => {
      const entry = zip.files[name];
      if (!entry || entry.dir || shouldSkipPath(name)) return;
      const ext = extname(name);
      if (!TEXT_EXTENSIONS.has(ext) && ext !== "") return;

      try {
        const content = await entry.async("string");
        if (content.length > 500_000) return;
        out.push({ path: name.replace(/\\/g, "/"), content });
      } catch {
        /* binary or unreadable */
      }
    }),
  );

  return out;
}
