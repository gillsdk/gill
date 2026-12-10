/**
 * Patch BigInt to allow calling `JSON.stringify` on objects that use it (like query keys).
 *
 * Applied on first use (not on import) so the package stays free of import side effects.
 */
export function patchBigIntToJson() {
  const prototype = BigInt.prototype as { toJSON?: () => string };
  // only add the `toJSON` method if it doesn't already exist
  if (prototype.toJSON === undefined) {
    prototype.toJSON = function (this: bigint) {
      return String(this);
    };
  }
}
