# @gillsdk/react

## 0.8.0

### Patch Changes

- [#358](https://github.com/gillsdk/gill/pull/358)
  [`754dcf7`](https://github.com/gillsdk/gill/commit/754dcf707a068b2003dd6118a7278d98eeee6aef) Thanks
  [@nickfrosty](https://github.com/nickfrosty)! - apply the `BigInt.prototype.toJSON` patch when `SolanaProvider`,
  `useSolanaClient`, or a hook that reads from the RPC is first used, instead of on import, so the package can be tree
  shaken. `useUpdateSolanaClient` does not apply it.

  **Check your code:** if you relied on only importing `@gillsdk/react` to `JSON.stringify` values containing a `bigint`
  (like in server side prefetching or dehydration that runs before any of the above), it now throws
  `TypeError: Do not know how to serialize a BigInt`. Pass a replacer instead:

  ```ts
  JSON.stringify(value, (_, v) => (typeof v === "bigint" ? String(v) : v));
  ```

- Updated dependencies [[`b17bcf5`](https://github.com/gillsdk/gill/commit/b17bcf581a20dcfb2a7f2c3aa0efa0281542609d),
  [`607b4aa`](https://github.com/gillsdk/gill/commit/607b4aa49e4a4a74be91601f28676da17592a720)]:
  - gill@0.14.1

## 0.7.0

## 0.6.2

### Patch Changes

- Updated dependencies [[`e345aa9`](https://github.com/gillsdk/gill/commit/e345aa9977513ce9f8635543bad3d5ed392365d5),
  [`0ea4c93`](https://github.com/gillsdk/gill/commit/0ea4c93d0f2a812b2fcceb2b467f8c9bb8b3afb8)]:
  - gill@0.14.0

## 0.6.1

### Patch Changes

- Updated dependencies [[`157dc22`](https://github.com/gillsdk/gill/commit/157dc221655d5fa56fc035d9fbaad58caa48af19)]:
  - gill@0.13.0

## 0.6.0

### Minor Changes

- [#267](https://github.com/gillsdk/gill/pull/267)
  [`459e9a7`](https://github.com/gillsdk/gill/commit/459e9a778b1316374c7028144dd41cde0c5c2455) Thanks
  [@tobeycodes](https://github.com/tobeycodes)! - fix: update solana client race condition

- [#270](https://github.com/gillsdk/gill/pull/270)
  [`91a3ac2`](https://github.com/gillsdk/gill/commit/91a3ac24d2b79f9d22e7a2b3df88cbd2a8465063) Thanks
  [@nickfrosty](https://github.com/nickfrosty)! - include wallet standard basics

- [#228](https://github.com/gillsdk/gill/pull/228)
  [`83bba6a`](https://github.com/gillsdk/gill/commit/83bba6a3643c5eb719f5018917308fd8dad6e540) Thanks
  [@JkrishnaD](https://github.com/JkrishnaD)! - update `useProgramAccounts` hook by removing the base58 encodings

- [#271](https://github.com/gillsdk/gill/pull/271)
  [`4f69014`](https://github.com/gillsdk/gill/commit/4f69014f182c7ea0a2d21d9b73e95acf704da8f1) Thanks
  [@nickfrosty](https://github.com/nickfrosty)! - update to esm over commonJS, including updating relative imports

- [#180](https://github.com/gillsdk/gill/pull/180)
  [`6ddaef9`](https://github.com/gillsdk/gill/commit/6ddaef9e530325678aa0c81a52661d003bf4a518) Thanks
  [@kirtiraj22](https://github.com/kirtiraj22)! - adds useMultipleAccounts hook

- [#174](https://github.com/gillsdk/gill/pull/174)
  [`d59e1fd`](https://github.com/gillsdk/gill/commit/d59e1fdc05a194f286c142bb8b9495432a7649fd) Thanks
  [@pratikbuilds](https://github.com/pratikbuilds)! - adds useSimulateTransaction hook

- [#176](https://github.com/gillsdk/gill/pull/176)
  [`34a0ac9`](https://github.com/gillsdk/gill/commit/34a0ac9d74e84b1a1bd0348daad3abae2e1f2a93) Thanks
  [@pratikbuilds](https://github.com/pratikbuilds)! - adds useTokenAccountBalance hook

### Patch Changes

- [#264](https://github.com/gillsdk/gill/pull/264)
  [`9c22897`](https://github.com/gillsdk/gill/commit/9c228971124c7e711cbbad15b7298fca5dec4c62) Thanks
  [@nickfrosty](https://github.com/nickfrosty)! - updated token program imports from "gill/programs/token" to
  "gill/programs"

- [#233](https://github.com/gillsdk/gill/pull/233)
  [`0474578`](https://github.com/gillsdk/gill/commit/04745787a188baa1395cd1a6cc4ff07b98b305d7) Thanks
  [@vict0rcarvalh0](https://github.com/vict0rcarvalh0)! - fix(react): respect user-provided enabled field in hooks

- Updated dependencies [[`55e5628`](https://github.com/gillsdk/gill/commit/55e562846a0865c0c9773f638e5a48b35e89ed5b),
  [`2efea9f`](https://github.com/gillsdk/gill/commit/2efea9fde46aca6c030c6bcc07ae2aee4f359ea8),
  [`459e9a7`](https://github.com/gillsdk/gill/commit/459e9a778b1316374c7028144dd41cde0c5c2455),
  [`8849226`](https://github.com/gillsdk/gill/commit/8849226d153f9a2660796b829ad44b5e37bae1a0),
  [`9c22897`](https://github.com/gillsdk/gill/commit/9c228971124c7e711cbbad15b7298fca5dec4c62),
  [`b94c6f4`](https://github.com/gillsdk/gill/commit/b94c6f4cf0f83bfea550b19580d930fbde908911),
  [`ee23f2a`](https://github.com/gillsdk/gill/commit/ee23f2a3fbabd31c3ca040e7def970aa552afdf9),
  [`54e2e96`](https://github.com/gillsdk/gill/commit/54e2e96f87192d36080ececfba0cc3b64c608485),
  [`8a50e71`](https://github.com/gillsdk/gill/commit/8a50e7151da1b1f270850b25127ac0a671fe6aa5)]:
  - gill@0.12.0

## 0.5.1

### Patch Changes

- Updated dependencies [[`7f77aa4`](https://github.com/gillsdk/gill/commit/7f77aa47385680bfb331e36f4f2a8d6a0c8aa250),
  [`a828da0`](https://github.com/gillsdk/gill/commit/a828da0b2e4e87436d254062d339167fed3db8ab)]:
  - gill@0.11.0

## 0.5.0

### Minor Changes

- [#173](https://github.com/gillsdk/gill/pull/173)
  [`230d982`](https://github.com/gillsdk/gill/commit/230d982ae177c6912e46b46dabbcb7aae49addb1) Thanks
  [@pratikbuilds](https://github.com/pratikbuilds)! - added `useRecentPrioritizationFees` hook

- [#187](https://github.com/gillsdk/gill/pull/187)
  [`50982c2`](https://github.com/gillsdk/gill/commit/50982c2721ba1e05e9f0981065c6fcc07dee9528) Thanks
  [@zsh28](https://github.com/zsh28)! - add the `useTransaction` hook

- [#171](https://github.com/gillsdk/gill/pull/171)
  [`347ff26`](https://github.com/gillsdk/gill/commit/347ff26b30b6fb8593a14ce996515440e3b0b295) Thanks
  [@pratikbuilds](https://github.com/pratikbuilds)! - added `useSlot` hook

- [#188](https://github.com/gillsdk/gill/pull/188)
  [`8494f99`](https://github.com/gillsdk/gill/commit/8494f99d82630389659359ba9b567124b0c04e3a) Thanks
  [@holps-7](https://github.com/holps-7)! - added `useSignaturesForAddress` hook

### Patch Changes

- [#179](https://github.com/gillsdk/gill/pull/179)
  [`b9e1027`](https://github.com/gillsdk/gill/commit/b9e102793b30b0bf8a5c8e512ecc20f04a1e6ddc) Thanks
  [@nickfrosty](https://github.com/nickfrosty)! - update repo location

- Updated dependencies [[`0473034`](https://github.com/gillsdk/gill/commit/0473034aaac424195b120e939d6501bfd6a24a9d),
  [`37b88f1`](https://github.com/gillsdk/gill/commit/37b88f1a3951db73e46d0969e2c0a2d400ba0579),
  [`b9e1027`](https://github.com/gillsdk/gill/commit/b9e102793b30b0bf8a5c8e512ecc20f04a1e6ddc),
  [`e1c47e9`](https://github.com/gillsdk/gill/commit/e1c47e9a84340bed35d5b33298c600a3b23628ff)]:
  - gill@0.10.3

## 0.4.4

### Patch Changes

- Updated dependencies [[`29b0b02`](https://github.com/gillsdk/gill/commit/29b0b0260b03ad2434a2e838204d248061e0fdfa),
  [`81c6bed`](https://github.com/gillsdk/gill/commit/81c6beddc314a98b75180e5241c7808da16c4f42)]:
  - gill@0.10.2

## 0.4.3

### Patch Changes

- Updated dependencies [[`c3f7b64`](https://github.com/gillsdk/gill/commit/c3f7b64ce7e2c2ed045ede39885e36c054fa1403),
  [`2571cec`](https://github.com/gillsdk/gill/commit/2571ceca9efab70fbe8b7e451a3be35db106dfd6)]:
  - gill@0.10.1

## 0.4.2

### Patch Changes

- Updated dependencies [[`0be650e`](https://github.com/gillsdk/gill/commit/0be650e92c1f8de1011e6fdbde0a66aaf07cc120)]:
  - gill@0.9.2

## 0.4.1

### Patch Changes

- Updated dependencies [[`537c26d`](https://github.com/gillsdk/gill/commit/537c26daa62519f9061891103862e902e1605a25),
  [`ebbc4d6`](https://github.com/gillsdk/gill/commit/ebbc4d6f5b8e616d600fd3542226a201a5d5df40)]:
  - gill@0.9.1

## 0.4.0

### Minor Changes

- [#96](https://github.com/gillsdk/gill/pull/96)
  [`844bcb3`](https://github.com/gillsdk/gill/commit/844bcb3e71937c9f4af8c93b2058d0d03f793a75) Thanks
  [@Gift-Stack](https://github.com/Gift-Stack)! - added `useTokenAccount` hook

### Patch Changes

- Updated dependencies [[`4bac16e`](https://github.com/gillsdk/gill/commit/4bac16ef9d11a11ca59bf2ffa99d23ad77e8bd21),
  [`90f7a8e`](https://github.com/gillsdk/gill/commit/90f7a8eeb9fbce3b4dd815912438075e3c6852ac),
  [`3f456f2`](https://github.com/gillsdk/gill/commit/3f456f297f4a656edc6d47c2bbcaf3350fb0cdf9),
  [`7dedc33`](https://github.com/gillsdk/gill/commit/7dedc33397a0346a8a56344d77a719e7238ef930),
  [`7e51f34`](https://github.com/gillsdk/gill/commit/7e51f34002e5ac5e54bf54f2a86d4c8a0149392d)]:
  - gill@0.9.0

## 0.3.0

### Minor Changes

- [#91](https://github.com/gillsdk/gill/pull/91)
  [`d6d5127`](https://github.com/gillsdk/gill/commit/d6d51274e0bd978433d39ba999ff7f6cdc15bfdb) Thanks
  [@nickfrosty](https://github.com/nickfrosty)! - add decoder support `useAccount` hook

- [#103](https://github.com/gillsdk/gill/pull/103)
  [`dd41a56`](https://github.com/gillsdk/gill/commit/dd41a569212f2438b174256d98bb3270fa07410d) Thanks
  [@nickfrosty](https://github.com/nickfrosty)! - added `useTokenMint` hook

### Patch Changes

- [#95](https://github.com/gillsdk/gill/pull/95)
  [`21b6688`](https://github.com/gillsdk/gill/commit/21b6688db106d6eaf959566308824307d04a271a) Thanks
  [@nickfrosty](https://github.com/nickfrosty)! - add support for AbortSignal on existing hooks

- [#86](https://github.com/gillsdk/gill/pull/86)
  [`193e5f3`](https://github.com/gillsdk/gill/commit/193e5f3df84c584ff2ebbec9d41eb4c84e903d70) Thanks
  [@nickfrosty](https://github.com/nickfrosty)! - added missing hooks to readme

- Updated dependencies [[`6f547ff`](https://github.com/gillsdk/gill/commit/6f547fff0731bd7530b1266f8a5c15eac2e80d32),
  [`56a7af8`](https://github.com/gillsdk/gill/commit/56a7af87878b914275f5189d99ea7c2674f45c0c),
  [`1314cda`](https://github.com/gillsdk/gill/commit/1314cda705d9734d4cdf1a42c985f25ae3737a92)]:
  - gill@0.8.3

## 0.2.1

### Patch Changes

- Updated dependencies [[`93b875a`](https://github.com/gillsdk/gill/commit/93b875a088a4830ef39e8084d3d5e6038c8a96cc)]:
  - gill@0.8.2

## 0.2.0

### Minor Changes

- [#82](https://github.com/gillsdk/gill/pull/82)
  [`05c8605`](https://github.com/gillsdk/gill/commit/05c8605ff00d65ba04b0b6e218d540da2a164232) Thanks
  [@nickfrosty](https://github.com/nickfrosty)! - standardized hook arg inputs

- [#79](https://github.com/gillsdk/gill/pull/79)
  [`26551ea`](https://github.com/gillsdk/gill/commit/26551ea988eb1db8490cd0bb1003e1805c75e327) Thanks
  [@nickfrosty](https://github.com/nickfrosty)! - added `useProgramAccounts` and `useSignatureStatuses` hooks

### Patch Changes

- Updated dependencies [[`b99ac65`](https://github.com/gillsdk/gill/commit/b99ac65a6de6d379e5f0f65b80c1f2a1a492d061)]:
  - gill@0.8.1

## 0.1.0

### Minor Changes

- [#76](https://github.com/gillsdk/gill/pull/76)
  [`56f142c`](https://github.com/gillsdk/gill/commit/56f142c537e30d5f74c337e600c2216be5dd525a) Thanks
  [@nickfrosty](https://github.com/nickfrosty)! - added basic react hooks

### Patch Changes

- [#77](https://github.com/gillsdk/gill/pull/77)
  [`b8ee97c`](https://github.com/gillsdk/gill/commit/b8ee97ccdd38a2d0d0bc2284cf9ecfad3e717ad1) Thanks
  [@nickfrosty](https://github.com/nickfrosty)! - refactor peer dep due to changeset limitations

- Updated dependencies [[`2cb27d5`](https://github.com/gillsdk/gill/commit/2cb27d5b2450002038bf6501015c259eb4c43ee6),
  [`6415cd7`](https://github.com/gillsdk/gill/commit/6415cd774ea333135756863a227613d8d075fa8a),
  [`6b24c98`](https://github.com/gillsdk/gill/commit/6b24c982a7cd00b71be82ef65753d0cce074b868)]:
  - gill@0.8.0

## 0.0.2

### Patch Changes

- Updated dependencies [[`6ae676f`](https://github.com/gillsdk/gill/commit/6ae676f0f06c0ab07af8b2d03fd2e0f3fb051916),
  [`1438ba7`](https://github.com/gillsdk/gill/commit/1438ba7fbf1a572d7c8c7936b70ba85e775d2cf0)]:
  - gill@0.0.4
