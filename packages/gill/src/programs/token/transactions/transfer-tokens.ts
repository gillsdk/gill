import type {
  Address,
  TransactionMessageWithBlockhashLifetime,
  TransactionMessageWithFeePayer,
  TransactionSigner,
  TransactionVersion,
} from "@solana/kit";

import { checkedAddress, checkedTransactionSigner, createTransaction } from "../../../core";
import type { FullTransaction, Simplify } from "../../../types";
import { checkedTokenProgramAddress, getAssociatedTokenAccountAddress } from "../addresses";
import { getTransferTokensInstructions, type GetTransferTokensInstructionsArgs } from "../instructions";
import type { TransactionBuilderInput } from "./types";

type GetTransferTokensTransactionInput = Simplify<
  Omit<GetTransferTokensInstructionsArgs, "destinationAta" | "sourceAta"> &
    Partial<Pick<GetTransferTokensInstructionsArgs, "destinationAta" | "sourceAta">>
>;

/**
 * Create a transaction that can transfer tokens to the desired wallet/owner,
 * including creating their ATA if it does not exist
 *
 * The transaction has the following defaults:
 * - Default `version` = `legacy`
 * - Default `computeUnitLimit` = `80_000`
 *
 * @remarks
 *
 * - with a 1 iteration associated token account (ata) bump search, transferring uses about:
 *    - existing ata: 9_400cu (token), 6_600cu (token-2022)
 *    - creating the ata: 25_400cu (token), 20_500cu (token-2022)
 * - each further bump search iteration adds 1_500cu, so the cost depends on the `destination` and `mint`
 *
 * @example
 * ```
 * const destination = address(...);
 *
 * const transferTokensTx = await buildTransferTokensTransaction({
 *   feePayer: signer,
 *   latestBlockhash,
 *   mint,
 *   authority: signer,
 *   amount: 900, // note: be sure to consider the mint's `decimals` value
 *   // if decimals=2 => this will transfer 9.00 tokens
 *   // if decimals=4 => this will transfer 0.090 tokens
 *   destination,
 *   // use the correct token program for the `mint`
 *   tokenProgram, // default=TOKEN_PROGRAM_ADDRESS
 *   // default cu limit set to be optimized, but can be overridden here
 *   // computeUnitLimit?: number,
 *   // obtain from your favorite priority fee api
 *   // computeUnitPrice?: number, // no default set
 * });
 * ```
 */
export async function buildTransferTokensTransaction<
  TVersion extends TransactionVersion = "legacy",
  TFeePayer extends TransactionSigner = TransactionSigner,
>(
  args: GetTransferTokensTransactionInput & TransactionBuilderInput<TVersion, TFeePayer>,
): Promise<FullTransaction<TVersion, TransactionMessageWithFeePayer>>;
export async function buildTransferTokensTransaction<
  TVersion extends TransactionVersion = "legacy",
  TFeePayer extends TransactionSigner = TransactionSigner,
  TLifetimeConstraint extends
    TransactionMessageWithBlockhashLifetime["lifetimeConstraint"] = TransactionMessageWithBlockhashLifetime["lifetimeConstraint"],
>(
  args: GetTransferTokensTransactionInput & TransactionBuilderInput<TVersion, TFeePayer, TLifetimeConstraint>,
): Promise<FullTransaction<TVersion, TransactionMessageWithFeePayer, TransactionMessageWithBlockhashLifetime>>;
export async function buildTransferTokensTransaction<
  TVersion extends TransactionVersion,
  TFeePayer extends Address | TransactionSigner,
  TLifetimeConstraint extends TransactionMessageWithBlockhashLifetime["lifetimeConstraint"],
>(args: GetTransferTokensTransactionInput & TransactionBuilderInput<TVersion, TFeePayer, TLifetimeConstraint>) {
  args.tokenProgram = checkedTokenProgramAddress(args.tokenProgram);
  args.feePayer = checkedTransactionSigner(args.feePayer);
  args.mint = checkedAddress(args.mint);

  [args.destinationAta, args.sourceAta] = await Promise.all([
    !args.destinationAta
      ? getAssociatedTokenAccountAddress(args.mint, args.destination, args.tokenProgram)
      : args.destinationAta,
    !args.sourceAta ? getAssociatedTokenAccountAddress(args.mint, args.authority, args.tokenProgram) : args.sourceAta,
  ]);

  if (!args.computeUnitLimit) {
    /**
     * creating the ata costs the most: about 25_500cu (token) or 20_800cu (token-2022), measured on a local validator,
     * plus 1_500cu for each ata bump search iteration after the first. more than `n` iterations happens 1 in 2^n times.
     *
     * `80_000` covers 37 iterations for token (40 for token-2022), so about 1 in 137 billion accounts need more.
     * the spare room also allows for token-2022 mints with extensions that enlarge the token account
     */
    args.computeUnitLimit = 80_000;
  }

  return createTransaction(
    (({ feePayer, version, computeUnitLimit, computeUnitPrice, latestBlockhash }: typeof args) => ({
      computeUnitLimit,
      computeUnitPrice,
      feePayer,
      instructions: getTransferTokensInstructions(
        (({
          tokenProgram,
          feePayer,
          mint,
          amount,
          destination,
          authority,
          destinationAta,
          sourceAta,
        }: typeof args) => ({
          amount,
          authority,
          destination,
          destinationAta: destinationAta as Address,
          feePayer,
          mint,
          sourceAta: sourceAta as Address,
          tokenProgram,
        }))(args),
      ),
      latestBlockhash,
      version: version || "legacy",
    }))(args),
  );
}
