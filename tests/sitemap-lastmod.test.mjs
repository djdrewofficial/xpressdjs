import assert from "node:assert/strict";
import test from "node:test";
import {
  blogLastmod,
  formatLastmod,
  gitFileLastmod,
  isGitHistoryAvailable,
  resolvePageSource,
  staticPageLastmod,
} from "../lib/sitemap-lastmod.js";

test("formatLastmod yields YYYY-MM-DD from Date and ISO strings", () => {
  assert.equal(formatLastmod(new Date("2024-10-15T00:00:00.000Z")), "2024-10-15");
  assert.equal(formatLastmod("2026-08-05"), "2026-08-05");
  assert.equal(formatLastmod("2026-08-05T12:34:56.000Z"), "2026-08-05");
  assert.equal(formatLastmod(new Date("invalid")), null);
  assert.equal(formatLastmod(null), null);
  assert.equal(formatLastmod(""), null);
});

test("blogLastmod prefers updated over date", () => {
  assert.equal(
    blogLastmod({ date: new Date("2024-10-15T00:00:00.000Z") }),
    "2024-10-15",
  );
  assert.equal(
    blogLastmod({
      date: new Date("2024-10-15T00:00:00.000Z"),
      updated: new Date("2026-01-02T00:00:00.000Z"),
    }),
    "2026-01-02",
  );
  assert.equal(blogLastmod({}), null);
  assert.equal(blogLastmod(null), null);
});

test("resolvePageSource maps URL paths to Astro files", () => {
  const files = new Set([
    "src/pages/index.astro",
    "src/pages/es/index.astro",
    "src/pages/pricing.astro",
    "src/pages/es/pricing.astro",
    "src/pages/services/index.astro",
    "src/pages/es/services/index.astro",
    "src/pages/wedding-blog/index.astro",
  ]);
  const exists = (p) => files.has(p);

  assert.equal(resolvePageSource("/", exists), "src/pages/index.astro");
  assert.equal(resolvePageSource("/es/", exists), "src/pages/es/index.astro");
  assert.equal(resolvePageSource("/pricing/", exists), "src/pages/pricing.astro");
  assert.equal(resolvePageSource("/es/pricing/", exists), "src/pages/es/pricing.astro");
  assert.equal(resolvePageSource("/services/", exists), "src/pages/services/index.astro");
  assert.equal(resolvePageSource("/es/services/", exists), "src/pages/es/services/index.astro");
  assert.equal(resolvePageSource("/wedding-blog/", exists), "src/pages/wedding-blog/index.astro");
  assert.equal(resolvePageSource("/missing/", exists), null);
});

test("isGitHistoryAvailable is false for shallow clones and missing git", () => {
  assert.equal(
    isGitHistoryAvailable({
      run: (args) => {
        if (args.includes("--is-inside-work-tree")) return "true\n";
        if (args.includes("--is-shallow-repository")) return "true\n";
        throw new Error(`unexpected ${args.join(" ")}`);
      },
    }),
    false,
  );
  assert.equal(
    isGitHistoryAvailable({
      run: () => {
        throw new Error("git missing");
      },
    }),
    false,
  );
  assert.equal(
    isGitHistoryAvailable({
      run: (args) => {
        if (args.includes("--is-inside-work-tree")) return "true\n";
        if (args.includes("--is-shallow-repository")) return "false\n";
        throw new Error(`unexpected ${args.join(" ")}`);
      },
    }),
    true,
  );
});

test("gitFileLastmod and staticPageLastmod omit dates without usable history", () => {
  assert.equal(gitFileLastmod("src/pages/index.astro", { available: false }), null);
  assert.equal(
    gitFileLastmod("src/pages/index.astro", {
      available: true,
      run: () => "2026-10-29\n",
    }),
    "2026-10-29",
  );
  assert.equal(
    gitFileLastmod("src/pages/index.astro", {
      available: true,
      run: () => {
        throw new Error("fail");
      },
    }),
    null,
  );

  const files = new Set(["src/pages/pricing.astro"]);
  assert.equal(
    staticPageLastmod("/pricing/", {
      available: false,
      exists: (p) => files.has(p),
    }),
    null,
  );
  assert.equal(
    staticPageLastmod("/pricing/", {
      available: true,
      exists: (p) => files.has(p),
      run: () => "2025-03-01\n",
    }),
    "2025-03-01",
  );
  // Never invent a build-time stamp when the source file cannot be resolved.
  assert.equal(
    staticPageLastmod("/nope/", {
      available: true,
      exists: () => false,
      run: () => "2025-03-01\n",
    }),
    null,
  );
});
