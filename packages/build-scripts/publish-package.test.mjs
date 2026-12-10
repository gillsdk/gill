import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import process from "node:process";
import { after, describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { canaryVersion } from "./canary-version.mjs";

const SCRIPT = fileURLToPath(new URL("./publish-package.mjs", import.meta.url));

// stub `npm` and `pnpm` on the `PATH`, so nothing ever reaches the registry
const stubs = mkdtempSync(join(tmpdir(), "publish-package-"));
const log = join(stubs, "calls.log");
for (const [command, body] of [
  ["npm", 'printf "%s" "$STUB_VIEW_OUTPUT"; exit "$STUB_VIEW_STATUS"'],
  ["pnpm", 'echo "$*" >> "$STUB_LOG"; [ "$1" != "$STUB_FAIL_COMMAND" ]'],
]) {
  writeFileSync(join(stubs, command), `#!/bin/sh\n${body}\n`);
  chmodSync(join(stubs, command), 0o755);
}
after(() => rmSync(stubs, { force: true, recursive: true }));

const published = (latest, versions = [latest], next) => ({
  output: JSON.stringify({ "dist-tags": { latest, next }, versions }),
  status: 0,
});
const neverPublished = { output: JSON.stringify({ error: { code: "E404" } }), status: 1 };
const lookupFailed = { output: JSON.stringify({ error: { code: "ETIMEDOUT" } }), status: 1 };

function run({ version, tag, view, failCommand = "" }) {
  rmSync(log, { force: true });
  const { status } = spawnSync(process.execPath, [SCRIPT], {
    env: {
      PATH: `${stubs}${delimiter}${process.env.PATH}`,
      PUBLISH_TAG: tag,
      STUB_FAIL_COMMAND: failCommand,
      STUB_LOG: log,
      STUB_VIEW_OUTPUT: view.output,
      STUB_VIEW_STATUS: String(view.status),
      npm_package_name: "gill",
      npm_package_version: version,
    },
  });
  return { calls: existsSync(log) ? readFileSync(log, "utf8").trim().split("\n") : [], status };
}

const publishAs = (tag) => `publish --tag ${tag} --access public --no-git-checks`;
const addLatest = (version) => `dist-tag add gill@${version} latest`;

describe("publish-package", () => {
  for (const [version, latest] of [
    ["0.17.1", "0.17.0"],
    ["0.18.0", "0.17.9"],
    ["0.100.0", "0.99.0"],
    ["1.0.0", "1.0.0-rc.1"],
  ]) {
    it(`moves next and latest for ${version} over ${latest}`, () => {
      const result = run({ tag: "next", version, view: published(latest) });
      assert.deepEqual(result, { calls: [publishAs("next"), addLatest(version)], status: 0 });
    });
  }

  for (const [version, latest, lineTag] of [
    ["0.15.1", "0.17.0", "release-0.15"],
    ["0.9.9", "0.10.0", "release-0.9"],
    ["1.0.0-rc.0", "1.0.0", "prerelease-1.0"],
    ["0.15.2-rc.0", "0.17.0", "prerelease-0.15"],
  ]) {
    it(`publishes ${version} as ${lineTag} when latest is ${latest}`, () => {
      const result = run({ tag: "next", version, view: published(latest) });
      assert.deepEqual(result, { calls: [publishAs(lineTag)], status: 0 });
    });
  }

  for (const [version, latest, next] of [
    ["1.0.0-rc.0", "0.17.0", undefined],
    ["1.0.0-rc.10", "0.17.0", "1.0.0-rc.9"],
  ]) {
    it(`moves only next for the prerelease ${version}`, () => {
      const result = run({ tag: "next", version, view: published(latest, [latest], next) });
      assert.deepEqual(result, { calls: [publishAs("next")], status: 0 });
    });
  }

  it("does not move latest for a prerelease published with PUBLISH_TAG=latest", () => {
    const result = run({ tag: "latest", version: "1.0.0-rc.0", view: published("0.17.0") });
    assert.deepEqual(result, { calls: [publishAs("next")], status: 0 });
  });

  it("moves latest but keeps a higher next", () => {
    const result = run({ tag: "next", version: "0.18.0", view: published("0.17.0", ["0.17.0"], "1.0.0-rc.0") });
    assert.deepEqual(result, { calls: [publishAs("latest")], status: 0 });
  });

  it("does not move next back for a lower prerelease", () => {
    const view = published("0.17.0", ["0.17.0", "1.0.0-rc.1"], "1.0.0-rc.1");
    const result = run({ tag: "next", version: "1.0.0-rc.0", view });
    assert.deepEqual(result, { calls: [publishAs("prerelease-1.0")], status: 0 });
  });

  it("publishes a package for the first time", () => {
    const result = run({ tag: "next", version: "0.1.0", view: neverPublished });
    assert.deepEqual(result, { calls: [publishAs("next"), addLatest("0.1.0")], status: 0 });
  });

  it("does not add latest to a first publish that is a prerelease", () => {
    const result = run({ tag: "next", version: "0.1.0-rc.0", view: neverPublished });
    assert.deepEqual(result, { calls: [publishAs("next")], status: 0 });
  });

  it("adds the missing latest tag when rerun after a failed dist-tag add", () => {
    const view = published("0.2.0", ["0.2.0", "0.3.0"], "0.3.0");
    const result = run({ tag: "next", version: "0.3.0", view });
    assert.deepEqual(result, { calls: [addLatest("0.3.0")], status: 0 });
  });

  it("fails the rerun when latest still cannot be added", () => {
    const view = published("0.2.0", ["0.2.0", "0.3.0"], "0.3.0");
    const result = run({ failCommand: "dist-tag", tag: "next", version: "0.3.0", view });
    assert.notEqual(result.status, 0);
  });

  for (const [reason, version, view] of [
    ["is below latest", "0.16.0", published("0.17.0", ["0.16.0", "0.17.0"], "0.16.0")],
    ["is already latest", "0.17.0", published("0.17.0", ["0.17.0"], "0.17.0")],
    ["is a prerelease", "1.0.0-rc.0", published("0.17.0", ["0.17.0", "1.0.0-rc.0"], "1.0.0-rc.0")],
    ["is not next", "0.18.0", published("0.17.0", ["0.17.0", "0.18.0"], "1.0.0-rc.0")],
  ]) {
    it(`changes nothing for a published version that ${reason}`, () => {
      assert.deepEqual(run({ tag: "next", version, view }), { calls: [], status: 0 });
    });
  }

  for (const [reason, view] of [
    ["errors", lookupFailed],
    ["returns nothing", { output: "", status: 0 }],
    ["has no latest tag", { output: JSON.stringify({ versions: "0.1.0" }), status: 0 }],
  ]) {
    it(`publishes nothing when the registry lookup ${reason}`, () => {
      const result = run({ tag: "next", version: "0.18.0", view });
      assert.deepEqual(result.calls, []);
      assert.notEqual(result.status, 0);
    });
  }

  it("does not move latest when publishing fails", () => {
    const result = run({ failCommand: "publish", tag: "next", version: "0.18.0", view: published("0.17.0") });
    assert.deepEqual(result.calls, [publishAs("next")]);
    assert.notEqual(result.status, 0);
  });

  it("fails when latest cannot be moved", () => {
    const result = run({ failCommand: "dist-tag", tag: "next", version: "0.18.0", view: published("0.17.0") });
    assert.notEqual(result.status, 0);
  });

  for (const [reason, view] of [
    ["a published package", published("0.17.0")],
    ["a new package", neverPublished],
    ["a failed lookup", lookupFailed],
  ]) {
    it(`only publishes the canary tag for ${reason}`, () => {
      for (const tag of ["canary", ""]) {
        const result = run({ tag, version: "0.0.0-canary-1", view });
        assert.deepEqual(result, { calls: [publishAs("canary")], status: 0 });
      }
    });
  }

  it("refuses to publish a release version as a canary", () => {
    for (const version of ["0.15.0", "0.15.0-rc.1"]) {
      const result = run({ tag: "canary", version, view: published("0.14.0") });
      assert.deepEqual(result.calls, []);
      assert.notEqual(result.status, 0);
    }
  });
});

describe("canaryVersion", () => {
  const date = new Date("2026-12-10T17:45:01.123Z");

  it("keeps the upcoming version and adds a unique suffix", () => {
    assert.equal(canaryVersion("0.15.0", "abc1234def", date), "0.15.0-canary-20261210174501-abc1234");
  });

  it("drops an existing prerelease and build", () => {
    assert.equal(canaryVersion("1.0.0-rc.1+build", "", date), "1.0.0-canary-20261210174501");
  });

  it("stays valid semver for an all-digit sha", () => {
    assert.match(canaryVersion("0.15.0", "0123456", date), /^0\.15\.0-canary-20261210174501-0123456$/);
  });
});
