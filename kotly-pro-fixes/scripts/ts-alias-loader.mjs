import { existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const root = process.env.KOTLY_APP_ROOT || new URL("..", import.meta.url).pathname;
const srcRoot = join(root, "src");

function resolveFile(base) {
  for (const candidate of [base, `${base}.ts`, `${base}.tsx`, join(base, "index.ts"), join(base, "index.tsx")]) {
    if (existsSync(candidate) && !candidate.endsWith("/")) return pathToFileURL(candidate).href;
  }
  return null;
}

export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith("@/")) {
    const target = resolveFile(join(srcRoot, specifier.slice(2)));
    if (target) return { url: target, shortCircuit: true };
  }
  return nextResolve(specifier, context);
}
