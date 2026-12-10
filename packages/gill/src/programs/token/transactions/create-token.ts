import type {
  TransactionMessageWithBlockhashLifetime,
  TransactionMessageWithFeePayer,
  TransactionSigner,
  TransactionVersion,
} from "@solana/kit";
import { TOKEN_2022_PROGRAM_ADDRESS } from "@solana-program/token-2022";

import { checkedTransactionSigner, createTransaction } from "../../../core";
import type { FullTransaction, Simplify } from "../../../types";
import { getTokenMetadataAddress } from "../../token-metadata";
import { checkedTokenProgramAddress, TOKEN_PROGRAM_ADDRESS } from "../addresses";
import { getCreateTokenInstructions, type GetCreateTokenInstructionsArgs } from "../instructions/create-token";
import type { TransactionBuilderInput } from "./types";

type GetCreateTokenTransactionInput = Simplify<
  Omit<GetCreateTokenInstructionsArgs, "metadataAddress"> &
    Partial<Pick<GetCreateTokenInstructionsArgs, "metadataAddress">>
>;

/**
 * Create a transaction that can create a token with metadata
 *
 * The transaction has the following defaults:
 * - Default `version` = `legacy`
 * - Default `computeUnitLimit`:
 *    - for TOKEN_PROGRAM_ADDRESS => `80_000`
 *    - for TOKEN_2022_PROGRAM_ADDRESS => `10_000`
 *
 * @remarks
 *
 * - TOKEN_PROGRAM_ADDRESS: uses up to about 39_000cu, plus 1_500cu for each extra bump search iteration of the
 *   metadata and edition addresses, so the cost depends on the `mint`
 * - TOKEN_2022_PROGRAM_ADDRESS: uses up to about 9_400cu with the largest metadata that fits in a transaction,
 *   and does not depend on the `mint`
 *
 * @example
 *
 * ```
 * const mint = await generateKeyPairSigner();
 *
 * const transaction = await buildCreateTokenTransaction({
 *   feePayer: signer,
 *   latestBlockhash,
 *   mint,
 *   metadata: {
 *     name: "Test Token",
 *     symbol: "TEST",
 *     uri: "https://example.com/metadata.json",
 *     isMutable: true,
 *   },
 *   // tokenProgram: TOKEN_PROGRAM_ADDRESS, // default
 *   // tokenProgram: TOKEN_2022_PROGRAM_ADDRESS,
 * });
 * ```
 */
export async function buildCreateTokenTransaction<
  TVersion extends TransactionVersion = "legacy",
  TFeePayer extends TransactionSigner = TransactionSigner,
>(
  args: GetCreateTokenTransactionInput & TransactionBuilderInput<TVersion, TFeePayer>,
): Promise<FullTransaction<TVersion, TransactionMessageWithFeePayer>>;
export async function buildCreateTokenTransaction<
  TVersion extends TransactionVersion = "legacy",
  TFeePayer extends TransactionSigner = TransactionSigner,
  TLifetimeConstraint extends
    TransactionMessageWithBlockhashLifetime["lifetimeConstraint"] = TransactionMessageWithBlockhashLifetime["lifetimeConstraint"],
>(
  args: GetCreateTokenTransactionInput & TransactionBuilderInput<TVersion, TFeePayer, TLifetimeConstraint>,
): Promise<FullTransaction<TVersion, TransactionMessageWithFeePayer, TransactionMessageWithBlockhashLifetime>>;
export async function buildCreateTokenTransaction<
  TVersion extends TransactionVersion,
  TFeePayer extends TransactionSigner,
  TLifetimeConstraint extends TransactionMessageWithBlockhashLifetime["lifetimeConstraint"],
>(args: GetCreateTokenTransactionInput & TransactionBuilderInput<TVersion, TFeePayer, TLifetimeConstraint>) {
  args.tokenProgram = checkedTokenProgramAddress(args.tokenProgram);
  args.feePayer = checkedTransactionSigner(args.feePayer);

  let metadataAddress = args.mint.address;

  if (args.tokenProgram === TOKEN_PROGRAM_ADDRESS) {
    metadataAddress = await getTokenMetadataAddress(args.mint);

    if (!args.computeUnitLimit) {
      /**
       * at most 38_979cu when both bump searches take 1 iteration, measured on a local validator over name, symbol
       * and uri lengths (short metadata costs more than long). the token metadata program searches for two addresses
       * (metadata and edition), each adding 1_500cu per extra iteration.
       *
       * `80_000` covers 27 extra iterations in total, so about 1 in 18 million mints need more
       */
      args.computeUnitLimit = 80_000;
    }
  } else if (args.tokenProgram === TOKEN_2022_PROGRAM_ADDRESS) {
    if (!args.computeUnitLimit) {
      // between 8_189cu and 9_327cu, measured on a local validator, up to the largest metadata that fits in a
      // transaction. there is no bump search, so the cost does not vary by `mint`
      args.computeUnitLimit = 10_000;
    }
  }

  return createTransaction(
    (({ feePayer, version, computeUnitLimit, computeUnitPrice, latestBlockhash }: typeof args) => ({
      computeUnitLimit,
      computeUnitPrice,
      feePayer,
      instructions: getCreateTokenInstructions(
        (({
          decimals,
          mintAuthority,
          freezeAuthority,
          updateAuthority,
          metadata,
          feePayer,
          tokenProgram,
          mint,
        }: typeof args) => ({
          decimals,
          feePayer,
          freezeAuthority,
          metadata,
          metadataAddress,
          mint: mint,
          mintAuthority,
          tokenProgram,
          updateAuthority,
        }))(args),
      ),
      latestBlockhash,
      version: version || "legacy",
    }))(args),
  );
}
