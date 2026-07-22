import { Encryptable, FheTypes } from "@cofhe/sdk";
import { getChainByName, chains } from "@cofhe/sdk/chains";
import { createCofheClient, createCofheConfig } from "@cofhe/sdk/web";
import type { Address, Hex } from "viem";
import { publicClient, walletClient } from "./viem";
import { normalizeNftSignalInput } from "./validation";

type StepCallback = (label: string, detail?: string) => void;

function cofheChain() {
  const configured = import.meta.env.VITE_CHAIN_NAME || "arb-sepolia";
  return getChainByName(configured) ?? chains.sepolia;
}

export async function connectedCofheClient(account: Address) {
  const config = createCofheConfig({
    supportedChains: [cofheChain()]
  });
  const client = createCofheClient(config);
  await client.connect(publicClient() as never, walletClient(account) as never);
  await client.permits.getOrCreateSelfPermit();
  return client;
}

export async function encryptBid(account: Address, bid: string, onStep: StepCallback) {
  const signal = normalizeNftSignalInput(bid);
  if (!signal.value) throw new Error(signal.error);
  const numericBid = BigInt(signal.value);
  const client = await connectedCofheClient(account);
  onStep("Permit ready", "Self permit exists for this account and chain");

  const builder = client.encryptInputs([Encryptable.uint64(numericBid)]);
  const withSteps = "onStep" in builder
    ? builder.onStep((step: unknown) => {
        onStep("Encrypting input", typeof step === "string" ? step : JSON.stringify(step));
      })
    : builder;

  const [encryptedBid] = await withSteps.execute();
  onStep("Ciphertext ready", "Only the encrypted NFT signal handle is sent to the contract");
  return { client, encryptedBid };
}

export async function decryptPercentile(account: Address, ctHandle: bigint | Hex) {
  const client = await connectedCofheClient(account);
  const result = await client.decryptForView(ctHandle, FheTypes.Uint8).set404RetryTimeout(20_000).execute();
  return Number(result);
}
