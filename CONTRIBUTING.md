# Contributing

## Bug fixes

If you've found a bug in gill that you'd like to fix, please [open an issue](https://github.com/gillsdk/gill/issues/new)
before working on specific code changes to ensure it is within scope and desire for this library. Once approved,
[submit a pull request](https://github.com/gillsdk/gill/pulls) with your changes. Include a helpful description of the
problem and how your changes address it, and provide tests so we can verify the fix works as expected.

## New features

If there's a new feature you'd like to see added to gill, please
[open an issue](https://github.com/gillsdk/gill/issues/new) before working on specific code changes to ensure it is
within scope and desire for this library.

Contributions are welcome and loved, but it's best to discuss major changes before investing time in implementation.

## System requirements

Before getting started, ensure your system has access to the following tools:

- [Node.js](https://nodejs.org/)
- [pnpm](https://pnpm.io/)

## Getting started

Clone and prepare the repo locally:

```sh
git clone https://github.com/gillsdk/gill.git
cd gill
pnpm install
```

Build all the packages in parallel (via Turborepo):

```sh
pnpm build
```

> Note: You must run the build command the first time manually before running the test commands detailed below.

To build a specific package, use the `--filter` flag:

```sh
pnpm build --filter=gill
pnpm build --filter=@gillsdk/react
# or multiple specific packages
pnpm build --filter=gill --filter=@gillsdk/react
```

## Running tests

All unit tests can be run at the same time (including rebuilding):

```sh
pnpm test
```

> Note: You must run the build command the first time manually before running the `test` command.

Please ensure that all tests are passing when submitting a pull request. If you're adding new features to the gill sdk,
always include tests.

## Release tags

When packages are published (other than `canary` releases), the `latest` and `next` npm tags never move to a lower
version:

- a stable version higher than `latest` takes `latest`, and `next` if it is also higher than `next`
- a prerelease higher than `latest` and `next` takes `next`. It never takes `latest` (except on a package's first
  publish, where npm sets it)
- any other stable version, like a `0.15.1` patch released after `0.17.0`, is tagged `release-X.Y` (here
  `release-0.15`). Install it with `gill@release-0.15`
- any other prerelease is tagged `prerelease-X.Y`, so `release-X.Y` stays on a stable version

If publishing succeeds but adding `latest` fails, rerun the publish to add it.

To roll back a release by hand, move **both** `latest` and `next` to the older version. If only `latest` is moved, the
next publish run (any push to `master` without pending changesets) sees `next` ahead of it and moves `latest` back. Do
this for each package being rolled back (`gill`, `@gillsdk/react`, `@gillsdk/solana-pay`), each with its own older
version:

```sh
npm dist-tag add gill@<older-version> latest
npm dist-tag add gill@<older-version> next
npm dist-tag add @gillsdk/react@<older-version> latest
npm dist-tag add @gillsdk/react@<older-version> next
npm dist-tag add @gillsdk/solana-pay@<older-version> latest
npm dist-tag add @gillsdk/solana-pay@<older-version> next
```

## Pull request process

When submitting a pull request:

- Ensure the pull request title and description explain the changes you made and why you made them.
- Include a test plan section that outlines how you tested your contributions. We do not accept contributions without
  tests.
- Ensure all tests pass.

When a pull request is created, gill maintainers will be notified automatically.

## Communication

- **GitHub issues**: For bug reports and feature requests
- **GitHub pull requests**: For code contributions
