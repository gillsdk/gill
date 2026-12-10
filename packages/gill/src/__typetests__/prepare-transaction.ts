import type {
  BaseTransactionMessage,
  Rpc,
  SolanaRpcApi,
  TransactionMessageWithBlockhashLifetime,
  TransactionMessageWithFeePayer,
} from "@solana/kit";
import { signTransactionMessageWithSigners } from "@solana/kit";

import { prepareTransaction } from "../core";

// [DESCRIBE] prepareTransaction
void (async () => {
  const rpc = null as unknown as Rpc<SolanaRpcApi>;

  const transactionWithoutBlockhash = null as unknown as BaseTransactionMessage<"legacy"> &
    TransactionMessageWithFeePayer;

  const transactionWithBlockhash = null as unknown as BaseTransactionMessage<"legacy"> &
    TransactionMessageWithBlockhashLifetime &
    TransactionMessageWithFeePayer;

  // @ts-expect-error Base transaction should not be a signable
  void signTransactionMessageWithSigners(transaction);

  void signTransactionMessageWithSigners(transactionWithBlockhash);

  // Supports input transactions without a blockhash
  {
    const newTx = await prepareTransaction({
      rpc,
      transaction: transactionWithoutBlockhash,
    });

    void signTransactionMessageWithSigners(newTx);
  }

  // Supports input transactions with a blockhash
  {
    const newTx = await prepareTransaction({
      rpc,
      transaction: transactionWithBlockhash,
    });

    void signTransactionMessageWithSigners(newTx);
  }
});
