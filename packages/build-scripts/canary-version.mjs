/**
 * Give every public package a canary version: the version it would release next, plus a unique suffix.
 *
 * Run after `changeset version`, which applies any pending changesets (on the "Version Packages" PR they are already
 * applied, so it changes nothing). `0.15.0` becomes `0.15.0-canary-20261210174501-abc1234`, so a canary from the
 * "Version Packages" PR is a prerelease of exactly the release it would publish, never the release version itself.
 *
 * Usage: node canary-version.mjs [commit-sha]
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const packagesDir = fileURLToPath(new URL("..", import.meta.url));

/** @returns the canary version for a package's current `version` */
export function canaryVersion(version, sha, date = new Date()) {
  const base = /^(\d+\.\d+\.\d+)(?:[-+].*)?$/.exec(version)?.[1];
  if (!base) throw new Error(`Invalid version: ${version}`);
  const timestamp = date.toISOString().replace(/\D/g, "").slice(0, 14);
  // one hyphenated identifier, so an all-digit sha with a leading zero is still valid semver
  return `${base}-canary-${timestamp}${sha ? `-${sha.slice(0, 7)}` : ""}`;
}

function main() {
  const sha = process.argv[2] || process.env.GITHUB_SHA;
  const date = new Date();
  for (const dir of readdirSync(packagesDir, { withFileTypes: true })) {
    if (!dir.isDirectory()) continue;
    const file = join(packagesDir, dir.name, "package.json");
    let raw;
    try {
      raw = readFileSync(file, "utf8");
    } catch {
      continue;
    }
    const pkg = JSON.parse(raw);
    if (pkg.private) continue;
    const version = canaryVersion(pkg.version, sha, date);
    console.log(`${pkg.name}: ${pkg.version} -> ${version}`);
    pkg.version = version;
    // internal dependencies use `workspace:*`, which pnpm replaces with these exact versions on publish
    writeFileSync(file, JSON.stringify(pkg, null, 2) + (raw.endsWith("\n") ? "\n" : ""));
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
