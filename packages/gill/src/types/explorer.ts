import type { SolanaClusterMoniker } from "./rpc";

type ExplorerLinkAccount = {
  address: string;
};
type ExplorerLinkTransaction = {
  transaction: string;
};
type ExplorerLinkBlock = {
  block: string;
};

/**
 * @param cluster - Default: `mainnet`
 */
export type GetExplorerLinkArgs = {
  cluster?: SolanaClusterMoniker | "localhost" | "mainnet-beta";
  // `{}` keeps the public type unchanged, `object` would also accept values typed without these keys
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
} & (ExplorerLinkAccount | ExplorerLinkBlock | ExplorerLinkTransaction | {});
