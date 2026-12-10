---
"gill": patch
---

raise the default `computeUnitLimit` of `buildMintTokensTransaction` and `buildTransferTokensTransaction` from `31_000`
to `80_000`. the old limit was too low for some transactions that create the destination token account.

also raise the default for `buildCreateTokenTransaction` with the original token program from `60_000` to `80_000`,
since creating the metadata of some mints needed more. if you set
`computeUnitPrice`, the higher limits also raise the priority fee when you rely on the default
