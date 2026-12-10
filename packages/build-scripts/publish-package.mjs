/**
 * Publish the package in the current directory, run by each public package's `publish-impl` script.
 *
 * - `PUBLISH_TAG=canary` (default): publish under `canary`
 * - any other value is a release. `latest` and `next` never move to a lower version:
 *    - a version higher than the current `latest` takes `latest`, and `next` if also higher than `next`
 *    - a prerelease never takes `latest`, only `next` (npm itself sets `latest` on a package's first publish)
 *    - anything else goes under `release-<major>.<minor>` (like a patch from an older release branch), or
 *      `prerelease-<major>.<minor>` for a prerelease, so a release candidate never takes a release line's tag
 *    - rerunning after a failed `dist-tag add` adds the missing `latest` tag
 */
import { spawnSync } from "node:child_process";
import process from "node:process";

const { npm_package_name: name, npm_package_version: version } = process.env;
const publishTag = process.env.PUBLISH_TAG || "canary";

/** @returns the registry's versions, `latest` tag and `next` tag, or `null` when the package was never published */
function lookupPackage() {
  const result = spawnSync("npm", ["view", name, "--json", "versions", "dist-tags"], { encoding: "utf8" });
  let response;
  try {
    response = JSON.parse(result.stdout);
  } catch {
    // handled below
  }
  if (response?.error?.code === "E404") return null;
  const versions = [response?.versions ?? []].flat();
  const latest = response?.["dist-tags"]?.latest;
  if (result.status !== 0 || !versions.length || !latest) {
    throw new Error(`Unable to look up ${name} in the registry:\n${result.error?.message ?? result.stderr}`);
  }
  return { latest, next: response["dist-tags"].next, versions };
}

function parseVersion(value) {
  const match = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/.exec(value ?? "");
  if (!match) throw new Error(`Invalid version: ${value}`);
  return { core: match.slice(1, 4).map(Number), prerelease: match[4]?.split(".") ?? [] };
}

/** semver precedence */
function isHigher(value, other) {
  const a = parseVersion(value);
  const b = parseVersion(other);
  for (let i = 0; i < 3; i++) {
    if (a.core[i] !== b.core[i]) return a.core[i] > b.core[i];
  }
  // a release is higher than any of its prereleases
  if (!a.prerelease.length || !b.prerelease.length) return !a.prerelease.length && b.prerelease.length > 0;
  for (let i = 0; i < Math.min(a.prerelease.length, b.prerelease.length); i++) {
    const [x, y] = [a.prerelease[i], b.prerelease[i]];
    if (x === y) continue;
    const [xIsNumber, yIsNumber] = [/^\d+$/.test(x), /^\d+$/.test(y)];
    if (xIsNumber && yIsNumber) return Number(x) > Number(y);
    if (xIsNumber !== yIsNumber) return yIsNumber;
    return x > y;
  }
  return a.prerelease.length > b.prerelease.length;
}

function pnpm(...args) {
  const { status } = spawnSync("pnpm", args, { stdio: "inherit" });
  if (status !== 0) process.exit(status ?? 1);
}

function publish(tag) {
  pnpm("publish", "--tag", tag, "--access", "public", "--no-git-checks");
}

function main() {
  if (!name || !version) throw new Error("Run this through a package script (missing package name or version)");
  // a canary run must never publish a release version: npm never allows a published version to be reused
  if (publishTag === "canary" && !/-canary-/.test(version)) {
    throw new Error(`Refusing to publish ${name}@${version} as a canary: run canary-version.mjs first`);
  }

  let registry;
  try {
    registry = lookupPackage();
  } catch (err) {
    // canary publishes never move `latest`, so they are safe to attempt anyway
    if (publishTag !== "canary") throw err;
    return publish(publishTag);
  }

  const isPublished = registry?.versions.includes(version);
  if (publishTag === "canary") {
    return isPublished ? console.log(`${name}@${version} is already published`) : publish(publishTag);
  }

  const { core, prerelease } = parseVersion(version);
  const isStable = !prerelease.length;
  const addLatest = () => pnpm("dist-tag", "add", `${name}@${version}`, "latest");

  if (isPublished) {
    console.log(`${name}@${version} is already published`);
    // `next` on this version but a lower `latest` means an earlier run failed to add `latest`
    if (isStable && registry.next === version && isHigher(version, registry.latest)) addLatest();
    return;
  }

  const isAboveLatest = !registry || isHigher(version, registry.latest);
  const movesNext = isAboveLatest && (!registry?.next || isHigher(version, registry.next));
  const movesLatest = isAboveLatest && isStable;

  if (movesNext) {
    publish("next");
    if (movesLatest) addLatest();
  } else {
    publish(movesLatest ? "latest" : `${isStable ? "release" : "prerelease"}-${core[0]}.${core[1]}`);
  }
}

main();
