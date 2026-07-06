import hre from "hardhat";
import { expect } from "chai";
import { Encryptable, FheTypes } from "@cofhe/sdk";

type BenchmarkRow = {
  participants: number;
  network: string;
  encryptionTimeMs: number;
  submissionTimeMs: number;
  rankingTriggerMs: number;
  decryptionPollingMs: number;
  totalWallClockMs: number;
};

async function runBenchmark(participantCount: number): Promise<BenchmarkRow> {
  const signers = await hre.ethers.getSigners();
  const creator = signers[0];
  const vendors = signers.slice(1, participantCount + 1);
  const Parity = await hre.ethers.getContractFactory("Parity");
  const parity = (await Parity.deploy()) as any;
  await parity.waitForDeployment();

  const label = `Benchmark - ${participantCount} vendors - ${Date.now()}`;
  const dealId = hre.ethers.keccak256(hre.ethers.toUtf8Bytes(label));
  const started = Date.now();

  await parity.connect(creator).createDeal(label, participantCount, participantCount, 0);
  for (const vendor of vendors) {
    await parity.connect(vendor).joinDeal(dealId);
  }

  const encryptionStarted = Date.now();
  const encrypted = [];
  for (let index = 0; index < vendors.length; index++) {
    const client = await hre.cofhe.createClientWithBatteries(vendors[index]);
    const [input] = await client.encryptInputs([Encryptable.uint64(BigInt(100_000 + index * 7_500))]).execute();
    encrypted.push({ client, input });
  }
  const encryptionTimeMs = Date.now() - encryptionStarted;

  const submissionStarted = Date.now();
  for (let index = 0; index < vendors.length; index++) {
    await parity.connect(vendors[index]).submitEncryptedBid(dealId, encrypted[index].input);
  }
  const submissionTimeMs = Date.now() - submissionStarted;

  const rankingStarted = Date.now();
  await parity.connect(vendors[0]).triggerRanking(dealId);
  const rankingTriggerMs = Date.now() - rankingStarted;

  const decryptionStarted = Date.now();
  const revealed = [];
  for (let index = 0; index < vendors.length; index++) {
    const handle = await parity.connect(vendors[index]).getMyPercentileHandle(dealId);
    const percentile = await encrypted[index].client.decryptForView(handle, FheTypes.Uint8).execute();
    revealed.push(percentile);
  }
  const decryptionPollingMs = Date.now() - decryptionStarted;

  expect(revealed).to.have.length(participantCount);

  return {
    participants: participantCount,
    network: hre.network.name,
    encryptionTimeMs,
    submissionTimeMs,
    rankingTriggerMs,
    decryptionPollingMs,
    totalWallClockMs: Date.now() - started
  };
}

describe("Parity local benchmark", function () {
  it("records N=3 local mock timings", async function () {
    const result = await runBenchmark(3);
    console.log(`BENCHMARK ${JSON.stringify(result)}`);
  });

  it("records N=5 local mock timings", async function () {
    const result = await runBenchmark(5);
    console.log(`BENCHMARK ${JSON.stringify(result)}`);
  });
});
