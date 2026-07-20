import { useEffect, useMemo, useState } from "react";
import { getContractEvents, readContract, waitForTransactionReceipt } from "viem/actions";
import type { Address, Hex } from "viem";
import { HomePage } from "./pages/Home";
import { DealRoomPage } from "./pages/DealRoom";
import { PrivacyProofPage } from "./pages/PrivacyProof";
import { DemoModePage } from "./pages/DemoMode";
import { AnimatedBackground } from "./components/AnimatedBackground";
import { useWallet } from "./hooks/useWallet";
import {
  CONTRACT_ADDRESS,
  PARITY_ABI,
  PARITY_DEPLOYMENT,
  contractIsConfigured
} from "./lib/contract";
import { appChain, publicClient, walletClient, walletMatchesAppChain } from "./lib/viem";
import { createDealTag, fetchHealth, interpretResult, joinDealTag, normalizeTag } from "./lib/api";
import { dealIdForLabel, formatAddress } from "./lib/validation";
import { decryptPercentile, encryptBid } from "./lib/cofhe";
import { seededJudgeScenario } from "./app/copy";
import type { AuditEvent, DealInfo, EncryptionStep, OperationStatus, RevealedResult } from "./types";

type Page = "home" | "room" | "proof" | "demo";

const initialSteps: EncryptionStep[] = [
  { label: "Plaintext local", status: "complete", detail: "NFT valuation exists only in this browser input" },
  { label: "Permit ready", status: "pending" },
  { label: "Encrypting input", status: "pending" },
  { label: "Ciphertext ready", status: "pending" },
  { label: "Transaction submitted", status: "pending" }
];

const idleOperation: OperationStatus = {
  state: "idle",
  title: "Ready",
  detail: "Connect a wallet and select a supported network to start."
};

export function App() {
  const { wallet, connect, error: walletError } = useWallet();
  const [page, setPage] = useState<Page>("home");
  const [busy, setBusy] = useState(false);
  const [deal, setDeal] = useState<DealInfo>();
  const [steps, setSteps] = useState<EncryptionStep[]>(initialSteps);
  const [ciphertextPreview, setCiphertextPreview] = useState<string>();
  const [auditEvents, setAuditEvents] = useState<AuditEvent[]>([]);
  const [aiPayload, setAiPayload] = useState<unknown>();
  const [result, setResult] = useState<RevealedResult>();
  const [interpretation, setInterpretation] = useState<string>();
  const [backendStatus, setBackendStatus] = useState<"unknown" | "online" | "offline">("unknown");
  const [scenarioLabel, setScenarioLabel] = useState(seededJudgeScenario.label);
  const [operation, setOperation] = useState<OperationStatus>(idleOperation);
  const activeContractAddress = CONTRACT_ADDRESS;

  const hasContract = contractIsConfigured(activeContractAddress);
  const walletOnTargetChain = walletMatchesAppChain(wallet.chainId);
  const disabled = busy || !wallet.connected || !hasContract || !walletOnTargetChain;
  const roomSetupDisabledReason = !wallet.connected
    ? "Connect a wallet to create or join a room"
    : !hasContract
      ? "Configure a contract address before room actions"
      : !walletOnTargetChain
        ? `Switch wallet to ${appChain().name} before room actions`
        : busy
          ? "Wait for the current operation to finish"
          : undefined;
  const client = useMemo(() => publicClient(), []);

  useEffect(() => {
    fetchHealth()
      .then(() => setBackendStatus("online"))
      .catch(() => setBackendStatus("offline"));
  }, []);

  function pushAudit(name: string, detail: string, txHash?: Hex) {
    setAuditEvents((events) => [
      { name, detail, timestamp: new Date().toLocaleTimeString(), txHash },
      ...events
    ]);
  }

  function errorMessage(error: unknown) {
    if (!(error instanceof Error)) return "Unknown error";
    const message = error.message.split("\n")[0] ?? error.message;
    return message.length > 220 ? `${message.slice(0, 220)}...` : message;
  }

  async function withOperation<T>(title: string, detail: string, action: () => Promise<T>): Promise<T | undefined> {
    setOperation({ state: "running", title, detail });
    setBusy(true);
    try {
      const result = await action();
      setOperation({ state: "success", title, detail: `${title} completed.` });
      return result;
    } catch (error) {
      const detailMessage = errorMessage(error);
      setOperation({ state: "error", title, detail: detailMessage });
      pushAudit(`${title} failed`, detailMessage);
      return undefined;
    } finally {
      setBusy(false);
    }
  }

  function setStep(label: string, status: EncryptionStep["status"], detail?: string) {
    setSteps((current) =>
      current.map((step) =>
        step.label === label ? { ...step, status, detail: detail ?? step.detail } : step
      )
    );
  }

  async function refreshDeal(dealId: Hex, fallback?: Partial<DealInfo>) {
    if (!hasContract) return;
    const [info, participants, submitters] = await Promise.all([
      readContract(client, { address: activeContractAddress, abi: PARITY_ABI, functionName: "getDealInfo", args: [dealId] }),
      readContract(client, { address: activeContractAddress, abi: PARITY_ABI, functionName: "getParticipants", args: [dealId] }).catch(() => [] as Address[]),
      readContract(client, { address: activeContractAddress, abi: PARITY_ABI, functionName: "getSubmitters", args: [dealId] }).catch(() => [] as Address[])
    ]);
    setDeal({
      dealId, label: info[0], threshold: Number(info[2]), maxPool: Number(info[3]),
      participantCount: Number(info[4]), submittedCount: Number(info[5]),
      rankingTriggered: Boolean(info[8]), participants, submitters, ...fallback
    });
  }

  async function refreshAuditFromContract() {
    if (!deal || !hasContract) return;
    const eventNames = ["DealCreated", "VendorJoined", "BidSubmitted", "RankingTriggered", "ResultPermissionGranted"] as const;
    const eventGroups = await Promise.all(
      eventNames.map((eventName) =>
        getContractEvents(client, {
          address: activeContractAddress, abi: PARITY_ABI, eventName,
          args: { dealId: deal.dealId }, fromBlock: 0n, toBlock: "latest"
        } as never).catch(() => [])
      )
    );
    const indexedEvents = eventGroups.flat().map((event) => {
      const args = (event as { args?: Record<string, unknown> }).args ?? {};
      const txHash = (event as { transactionHash?: Hex }).transactionHash;
      const eventName = (event as { eventName?: string }).eventName ?? "ContractEvent";
      const vendor = typeof args.vendor === "string" ? ` ${formatAddress(args.vendor)}` : "";
      const participantCount = typeof args.participantCount === "number" ? ` ${args.participantCount}` : "";
      return { name: eventName, detail: `${eventName}${vendor}${participantCount} from chain logs`, timestamp: "indexed", txHash } satisfies AuditEvent;
    }).reverse();
    setAuditEvents((events) => [...indexedEvents, ...events].slice(0, 40));
    await refreshDeal(deal.dealId);
  }

  async function createDeal(label: string, threshold: number, maxPool: number) {
    if (!wallet.address) return;
    setBusy(true);
    try {
      const normalized = label.trim();
      const dealId = dealIdForLabel(normalized);
      const txHash = await walletClient(wallet.address).writeContract({
        address: activeContractAddress, abi: PARITY_ABI, functionName: "createDeal",
        args: [normalized, threshold, maxPool, 0n]
      });
      setOperation({ state: "running", title: "Create NFT room", detail: "Waiting for transaction confirmation.", txHash });
      await waitForTransactionReceipt(client, { hash: txHash });
      await createDealTag({
        contractDealId: dealId, label: normalized, normalizedLabel: normalized.toLowerCase(),
        creatorWallet: wallet.address, threshold, maxPool
      }).catch(() => undefined);
      await refreshDeal(dealId);
      pushAudit("NFT room created", `${normalized} by ${formatAddress(wallet.address)}`);
    } finally {
      setBusy(false);
    }
  }

  async function normalizeDealTag(label: string) {
    setBusy(true);
    try {
      const response = await normalizeTag(label, [seededJudgeScenario.label]);
      setAiPayload(response.sanitizedPayload);
      if (response.suggestedMatch) setScenarioLabel(response.suggestedMatch);
      pushAudit("AI normalize-tag", response.reason);
    } finally {
      setBusy(false);
    }
  }

  async function joinDeal(dealId: Hex) {
    if (!wallet.address) return;
    setBusy(true);
    try {
      const txHash = await walletClient(wallet.address).writeContract({
        address: activeContractAddress, abi: PARITY_ABI, functionName: "joinDeal", args: [dealId]
      });
      setOperation({ state: "running", title: "Join NFT room", detail: "Waiting for transaction confirmation.", txHash });
      await waitForTransactionReceipt(client, { hash: txHash });
      await joinDealTag(dealId, wallet.address).catch(() => undefined);
      await refreshDeal(dealId);
      pushAudit("HolderJoined", formatAddress(wallet.address));
    } finally {
      setBusy(false);
    }
  }

  async function submitBid(value: string) {
    if (!wallet.address || !deal) return;
    setBusy(true);
    setSteps(initialSteps);
    setCiphertextPreview(undefined);
    try {
      setStep("Permit ready", "active");
      const { encryptedBid } = await encryptBid(wallet.address, value, (label, detail) => {
        setStep(label, "complete", detail);
      });
      const preview = String((encryptedBid as { ctHash?: unknown }).ctHash ?? encryptedBid).slice(0, 42);
      setCiphertextPreview(`${preview}...`);
      setStep("Transaction submitted", "active");
      const txHash = await walletClient(wallet.address).writeContract({
        address: activeContractAddress, abi: PARITY_ABI, functionName: "submitEncryptedBid",
        args: [deal.dealId, encryptedBid as never]
      });
      setOperation({ state: "running", title: "Submit encrypted NFT signal", detail: "Waiting for transaction confirmation.", txHash });
      await waitForTransactionReceipt(client, { hash: txHash });
      setStep("Transaction submitted", "complete", txHash);
      await refreshDeal(deal.dealId, { submittedCount: deal.submittedCount + 1 });
      pushAudit("NFTSignalSubmitted", `${formatAddress(wallet.address)} submitted ciphertext only`);
    } catch (error) {
      setStep("Transaction submitted", "error", error instanceof Error ? error.message : "Submit failed");
      throw error;
    } finally {
      setBusy(false);
    }
  }

  async function triggerRanking() {
    if (!wallet.address || !deal) return;
    setBusy(true);
    try {
      const txHash = await walletClient(wallet.address).writeContract({
        address: activeContractAddress, abi: PARITY_ABI, functionName: "triggerRanking", args: [deal.dealId]
      });
      setOperation({ state: "running", title: "Compute encrypted analytics", detail: "Waiting for encrypted ranking transaction.", txHash });
      await waitForTransactionReceipt(client, { hash: txHash });
      await refreshDeal(deal.dealId, { rankingTriggered: true });
      pushAudit("EncryptedAnalyticsComputed", "Encrypted pairwise NFT percentile completed");
    } finally {
      setBusy(false);
    }
  }

  async function revealMine() {
    if (!wallet.address || !deal) return;
    setBusy(true);
    try {
      const handle = await readContract(client, {
        address: activeContractAddress, abi: PARITY_ABI, functionName: "getMyPercentileHandle",
        account: wallet.address, args: [deal.dealId]
      });
      const value = await decryptPercentile(wallet.address, handle);
      setResult({ type: "percentile", value });
      pushAudit("ResultPermissionGranted", `${formatAddress(wallet.address)} revealed own NFT percentile locally`);
    } finally {
      setBusy(false);
    }
  }

  async function interpretMine() {
    if (!result) return;
    const response = await interpretResult({ resultType: result.type, value: result.value, category: "NFT valuation percentile" });
    setAiPayload(response.sanitizedPayload);
    setInterpretation(response.interpretation);
    pushAudit("AI interpret-result", "Sent only caller-owned revealed result");
  }

  async function unauthorizedAttempt(target: Address) {
    if (!wallet.address || !deal) return "Connect a wallet and select a ranked deal first.";
    try {
      const handle = await readContract(client, {
        address: activeContractAddress, abi: PARITY_ABI, functionName: "getPercentileHandleFor",
        account: wallet.address, args: [deal.dealId, target]
      });
      await decryptPercentile(wallet.address, handle);
      return "Unexpectedly succeeded. Treat this as a release blocker.";
    } catch {
      pushAudit("Unauthorized read blocked", `${formatAddress(wallet.address)} could not read ${formatAddress(target)}`);
      return "Access Denied. The contract/ACL did not provide this holder a decryptable handle.";
    }
  }

  const pageProps = {
    wallet, walletError, backendStatus,
    contractConfigured: hasContract,
    contractAddress: hasContract ? activeContractAddress : undefined,
    contractNetwork: PARITY_DEPLOYMENT.network,
    contractChainId: PARITY_DEPLOYMENT.chainId,
    contractExplorerUrl: PARITY_DEPLOYMENT.explorerUrl,
    defaultLabel: scenarioLabel, deal, steps, ciphertextPreview, auditEvents, aiPayload,
    result, interpretation, busy, operation,
    onConnectWallet: async () => { await withOperation("Connect wallet", "Requesting wallet account access.", connect); },
    onCreateDeal: async (label: string, threshold: number, maxPool: number) => { await withOperation("Create NFT room", "Creating collection analytics metadata on-chain.", () => createDeal(label, threshold, maxPool)); },
    onNormalizeTag: async (label: string) => { await withOperation("Normalize collection", "Checking public label similarity without private valuation data.", () => normalizeDealTag(label)); },
    onJoinDeal: async (dealId: Hex) => { await withOperation("Join NFT room", "Joining the selected public collection room.", () => joinDeal(dealId)); },
    onSubmitBid: async (value: string) => { await withOperation("Submit encrypted NFT signal", "Encrypting locally and submitting ciphertext on-chain.", () => submitBid(value)); },
    onTriggerRanking: async () => { await withOperation("Compute encrypted analytics", "Computing encrypted pairwise NFT percentile on-chain.", triggerRanking); },
    onReveal: async () => { await withOperation("Reveal own result", "Decrypting only the connected wallet's permitted handle.", revealMine); },
    onInterpret: async () => { await withOperation("Interpret result", "Sending only caller-owned revealed result to the sanitized AI endpoint.", interpretMine); },
    onUnauthorizedAttempt: unauthorizedAttempt,
    onRefreshAudit: async () => { await withOperation("Refresh audit", "Loading non-sensitive contract events and participants.", refreshAuditFromContract); }
  };

  return (
    <>
      <AnimatedBackground />
      <nav className="nav">
        <span className="nav__brand">Parity NFT</span>
        <button className={page === "home" ? "active" : ""} onClick={() => setPage("home")}>Home</button>
        <button className={page === "room" ? "active" : ""} onClick={() => setPage("room")}>Room</button>
        <button className={page === "proof" ? "active" : ""} onClick={() => setPage("proof")}>Proof</button>
        <button className={page === "demo" ? "active" : ""} onClick={() => setPage("demo")}>Demo</button>
      </nav>
      {page === "home" ? <HomePage {...pageProps} /> : null}
      {page === "room" ? (
        <DealRoomPage
          deal={deal} defaultLabel={scenarioLabel} steps={steps} ciphertextPreview={ciphertextPreview}
          auditEvents={auditEvents} result={result} interpretation={interpretation}
          disabled={disabled} setupDisabledReason={roomSetupDisabledReason} operation={operation}
          onCreateDeal={async (label, threshold, maxPool) => { await withOperation("Create NFT room", "Creating collection analytics metadata on-chain.", () => createDeal(label, threshold, maxPool)); }}
          onNormalizeTag={async (label) => { await withOperation("Normalize collection", "Checking public label similarity without private valuation data.", () => normalizeDealTag(label)); }}
          onJoinDeal={async (dealId) => { await withOperation("Join NFT room", "Joining the selected public collection room.", () => joinDeal(dealId)); }}
          onSubmitBid={async (value) => { await withOperation("Submit encrypted NFT signal", "Encrypting locally and submitting ciphertext on-chain.", () => submitBid(value)); }}
          onTriggerRanking={async () => { await withOperation("Compute encrypted analytics", "Computing encrypted pairwise NFT percentile on-chain.", triggerRanking); }}
          onReveal={async () => { await withOperation("Reveal own result", "Decrypting only the connected wallet's permitted handle.", revealMine); }}
          onInterpret={async () => { await withOperation("Interpret result", "Sending only caller-owned revealed result to the sanitized AI endpoint.", interpretMine); }}
          onUnauthorizedAttempt={unauthorizedAttempt}
          onRefreshAudit={async () => { await withOperation("Refresh audit", "Loading non-sensitive contract events and participants.", refreshAuditFromContract); }}
        />
      ) : null}
      {page === "proof" ? <PrivacyProofPage aiPayload={aiPayload} /> : null}
      {page === "demo" ? (
        <DemoModePage
          onUseScenario={() => {
            setScenarioLabel(seededJudgeScenario.label);
            pushAudit("Demo scenario loaded", seededJudgeScenario.label);
            setPage("home");
          }}
        />
      ) : null}
      <span className="srOnly">{scenarioLabel}</span>
    </>
  );
}
