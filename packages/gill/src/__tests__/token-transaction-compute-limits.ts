import type { Address, Blockhash, KeyPairSigner } from "@solana/kit";
import { generateKeyPairSigner } from "@solana/kit";
import { COMPUTE_BUDGET_PROGRAM_ADDRESS, getSetComputeUnitLimitInstruction } from "@solana-program/compute-budget";
import { TOKEN_2022_PROGRAM_ADDRESS } from "@solana-program/token-2022";

import {
  buildCreateTokenTransaction,
  buildMintTokensTransaction,
  buildTransferTokensTransaction,
  TOKEN_PROGRAM_ADDRESS,
} from "../programs/token";

describe("token transaction builders computeUnitLimit", () => {
  const latestBlockhash = { blockhash: "11111111111111111111111111111111" as Blockhash, lastValidBlockHeight: 0n };
  let signer: KeyPairSigner;
  let mintSigner: KeyPairSigner;
  let mint: Address;

  beforeAll(async () => {
    signer = await generateKeyPairSigner();
    mintSigner = await generateKeyPairSigner();
    mint = mintSigner.address;
  });

  const builders = {
    buildMintTokensTransaction: (tokenProgram: Address, computeUnitLimit?: number) =>
      buildMintTokensTransaction({
        amount: 1,
        computeUnitLimit,
        destination: signer.address,
        feePayer: signer,
        latestBlockhash,
        mint,
        mintAuthority: signer,
        tokenProgram,
      }),
    buildTransferTokensTransaction: (tokenProgram: Address, computeUnitLimit?: number) =>
      buildTransferTokensTransaction({
        amount: 1,
        authority: signer,
        computeUnitLimit,
        destination: signer.address,
        feePayer: signer,
        latestBlockhash,
        mint,
        tokenProgram,
      }),
  };

  const createTokenDefaults: [Address, number][] = [[TOKEN_2022_PROGRAM_ADDRESS, 10_000]];
  // known bug: `getTokenMetadataAddress` needs the node `Buffer` global, which the browser test environment removes
  if (!__BROWSER__) createTokenDefaults.push([TOKEN_PROGRAM_ADDRESS, 80_000]);

  it.each(createTokenDefaults)(
    "buildCreateTokenTransaction defaults and keeps an override for %s",
    async (tokenProgram, defaultUnits) => {
      expect.hasAssertions();
      for (const [override, units] of [
        [undefined, defaultUnits],
        [12_345, 12_345],
      ]) {
        const { instructions } = await buildCreateTokenTransaction({
          computeUnitLimit: override,
          feePayer: signer,
          latestBlockhash,
          metadata: { isMutable: true, name: "name", symbol: "symbol", uri: "uri" },
          mint: mintSigner,
          tokenProgram,
        });
        const computeBudget = instructions.filter((ix) => ix.programAddress === COMPUTE_BUDGET_PROGRAM_ADDRESS);

        expect(computeBudget).toEqual([getSetComputeUnitLimitInstruction({ units: units! })]);
      }
    },
  );

  describe.each(Object.keys(builders) as (keyof typeof builders)[])("%s", (name) => {
    it.each([TOKEN_PROGRAM_ADDRESS, TOKEN_2022_PROGRAM_ADDRESS])(
      "defaults to 80_000 and keeps an override for %s",
      async (tokenProgram) => {
        expect.hasAssertions();
        for (const [override, units] of [
          [undefined, 80_000],
          [12_345, 12_345],
        ]) {
          const { instructions } = await builders[name](tokenProgram, override);
          const computeBudget = instructions.filter((ix) => ix.programAddress === COMPUTE_BUDGET_PROGRAM_ADDRESS);

          expect(computeBudget).toEqual([getSetComputeUnitLimitInstruction({ units: units! })]);
        }
      },
    );
  });
});
