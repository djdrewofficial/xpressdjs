import { existsSync } from "node:fs";
import { execFileSync } from "node:child_process";

/** Format a Date or date-like value as W3C datetime (YYYY-MM-DD). */
export function formatLastmod(value) {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return value.toISOString().slice(0, 10);
  }
  if (typeof value === "string") {
    const m = value.trim().match(/^(\d{4}-\d{2}-\d{2})/);
    return m ? m[1] : null;
  }
  return null;
}

/** Blog lastmod from frontmatter: updated ?? date. */
export function blogLastmod(frontmatter) {
  if (!frontmatter || typeof frontmatter !== "object") return null;
  return formatLastmod(frontmatter.updated ?? frontmatter.date);
}

/**
 * Map a sitemap pathname (e.g. /pricing/ or /es/services/) to its Astro
 * source file under src/pages/. Returns null when no file is found.
 */
export function resolvePageSource(pathname, exists = existsSync) {
  if (typeof pathname !== "string" || !pathname.startsWith("/")) return null;
  let p = pathname;
  if (p.length > 1) p = p.replace(/\/$/, "");

  if (p === "" || p === "/") return exists("src/pages/index.astro") ? "src/pages/index.astro" : null;
  if (p === "/es") return exists("src/pages/es/index.astro") ? "src/pages/es/index.astro" : null;

  const base = `src/pages${p}`;
  if (exists(`${base}.astro`)) return `${base}.astro`;
  if (exists(`${base}/index.astro`)) return `${base}/index.astro`;
  return null;
}

function defaultRun(args, opts) {
  return execFileSync(args[0], args.slice(1), {
    encoding: "utf8",
    cwd: opts?.cwd,
    stdio: ["ignore", "pipe", "pipe"],
  });
}

/**
 * True only when git is available and the clone is not shallow.
 * Shallow Cloudflare Pages clones omit reliable per-file history — callers
 * should skip lastmod for static pages rather than stamp the build date.
 */
export function isGitHistoryAvailable({ run = defaultRun, cwd } = {}) {
  try {
    const inside = String(run(["git", "rev-parse", "--is-inside-work-tree"], { cwd })).trim();
    if (inside !== "true") return false;
    const shallow = String(run(["git", "rev-parse", "--is-shallow-repository"], { cwd })).trim();
    if (shallow === "true") return false;
    return true;
  } catch {
    return false;
  }
}

/**
 * Last commit date (YYYY-MM-DD) for a repo-relative source file, or null.
 * Never falls back to the current build time.
 */
export function gitFileLastmod(relPath, { available, run = defaultRun, cwd } = {}) {
  if (!available) return null;
  if (typeof relPath !== "string" || !relPath) return null;
  try {
    const out = String(
      run(["git", "log", "-1", "--format=%cs", "--", relPath], { cwd }),
    ).trim();
    return formatLastmod(out);
  } catch {
    return null;
  }
}

/** lastmod for a static page URL path, or null when git history is unusable. */
export function staticPageLastmod(pathname, opts = {}) {
  const available = opts.available ?? isGitHistoryAvailable(opts);
  if (!available) return null;
  const src = resolvePageSource(pathname, opts.exists);
  if (!src) return null;
  return gitFileLastmod(src, { ...opts, available: true });
}
