---
"@gillsdk/react": patch
---

apply the `BigInt.prototype.toJSON` patch when `SolanaProvider`, `useSolanaClient`, or a hook that reads from the RPC is
first used, instead of on import, so the package can be tree shaken. `useUpdateSolanaClient` does not apply it.

**Check your code:** if you relied on only importing `@gillsdk/react` to `JSON.stringify` values containing a `bigint`
(like in server side prefetching or dehydration that runs before any of the above), it now throws
`TypeError: Do not know how to serialize a BigInt`. Pass a replacer instead:

```ts
JSON.stringify(value, (_, v) => (typeof v === "bigint" ? String(v) : v));
```
