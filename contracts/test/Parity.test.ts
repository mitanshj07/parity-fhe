import { expect } from "chai";
import hre from "hardhat";
import { Encryptable, FheTypes } from "@cofhe/sdk";

const LABEL = "Acme Corp - CRM Renewal - Q3";

describe("Parity", function () {
  async function deployFixture() {
    const [creator, vendorA, vendorB, vendorC, outsider] = await hre.ethers.getSigners();
    const Parity = await hre.ethers.getContractFactory("Parity");
    const parity = (await Parity.deploy()) as any;
    await parity.waitForDeployment();

    const dealId = hre.ethers.keccak256(hre.ethers.toUtf8Bytes(LABEL));

    return { parity, creator, vendorA, vendorB, vendorC, outsider, dealId };
  }

  async function encryptedBid(value: bigint, signer: unknown) {
    const client = await hre.cofhe.createClientWithBatteries(signer as never);
    const [encrypted] = await client.encryptInputs([Encryptable.uint64(value)]).execute();
    return { client, encrypted };
  }

  async function createAndJoinThree() {
    const ctx = await deployFixture();
    await ctx.parity.connect(ctx.creator).createDeal(LABEL, 3, 5, 0);
    await ctx.parity.connect(ctx.vendorA).joinDeal(ctx.dealId);
    await ctx.parity.connect(ctx.vendorB).joinDeal(ctx.dealId);
    await ctx.parity.connect(ctx.vendorC).joinDeal(ctx.dealId);
    return ctx;
  }

  it("creates a valid deal", async function () {
    const { parity, creator, dealId } = await deployFixture();

    await expect(parity.connect(creator).createDeal(LABEL, 3, 0, 0))
      .to.emit(parity, "DealCreated")
      .withArgs(dealId, LABEL, creator.address, 3, 5, 0);

    const info = await parity.getDealInfo(dealId);
    expect(info.label).to.equal(LABEL);
    expect(info.threshold).to.equal(3);
    expect(info.maxPool).to.equal(5);
  });

  it("rejects invalid threshold and max pool", async function () {
    const { parity } = await deployFixture();

    await expect(parity.createDeal(LABEL, 2, 5, 0)).to.be.revertedWithCustomError(parity, "InvalidThreshold");
    await expect(parity.createDeal(LABEL, 3, 2, 0)).to.be.revertedWithCustomError(parity, "InvalidMaxPool");
    await expect(parity.createDeal(LABEL, 3, 9, 0)).to.be.revertedWithCustomError(parity, "InvalidMaxPool");
  });

  it("joins, rejects duplicate joins, and rejects pool overflow", async function () {
    const { parity, creator, vendorA, vendorB, vendorC, outsider, dealId } = await deployFixture();
    await parity.connect(creator).createDeal(LABEL, 3, 3, 0);

    await expect(parity.connect(vendorA).joinDeal(dealId))
      .to.emit(parity, "VendorJoined")
      .withArgs(dealId, vendorA.address);
    await expect(parity.connect(vendorA).joinDeal(dealId)).to.be.revertedWithCustomError(parity, "AlreadyJoined");
    await parity.connect(vendorB).joinDeal(dealId);
    await parity.connect(vendorC).joinDeal(dealId);
    await expect(parity.connect(outsider).joinDeal(dealId)).to.be.revertedWithCustomError(parity, "PoolFull");
  });

  it("rejects submission from non-joined wallet", async function () {
    const { parity, creator, outsider, dealId } = await deployFixture();
    await parity.connect(creator).createDeal(LABEL, 3, 5, 0);
    const { encrypted } = await encryptedBid(100n, outsider);

    await expect(parity.connect(outsider).submitEncryptedBid(dealId, encrypted)).to.be.revertedWithCustomError(
      parity,
      "MustJoinFirst"
    );
  });

  it("accepts encrypted bids only once", async function () {
    const ctx = await createAndJoinThree();
    const { encrypted } = await encryptedBid(120000n, ctx.vendorA);

    await expect(ctx.parity.connect(ctx.vendorA).submitEncryptedBid(ctx.dealId, encrypted))
      .to.emit(ctx.parity, "BidSubmitted")
      .withArgs(ctx.dealId, ctx.vendorA.address);
    await expect(ctx.parity.connect(ctx.vendorA).submitEncryptedBid(ctx.dealId, encrypted)).to.be.revertedWithCustomError(
      ctx.parity,
      "AlreadySubmitted"
    );
  });

  it("rejects ranking before threshold", async function () {
    const ctx = await createAndJoinThree();
    const { encrypted } = await encryptedBid(120000n, ctx.vendorA);
    await ctx.parity.connect(ctx.vendorA).submitEncryptedBid(ctx.dealId, encrypted);

    await expect(ctx.parity.connect(ctx.vendorA).triggerRanking(ctx.dealId)).to.be.revertedWithCustomError(
      ctx.parity,
      "ThresholdNotReached"
    );
  });

  it("computes encrypted ranks and percentiles for three vendors", async function () {
    const ctx = await createAndJoinThree();
    const bidA = await encryptedBid(1250000n, ctx.vendorA);
    const bidB = await encryptedBid(980000n, ctx.vendorB);
    const bidC = await encryptedBid(1780000n, ctx.vendorC);

    await ctx.parity.connect(ctx.vendorA).submitEncryptedBid(ctx.dealId, bidA.encrypted);
    await ctx.parity.connect(ctx.vendorB).submitEncryptedBid(ctx.dealId, bidB.encrypted);
    await ctx.parity.connect(ctx.vendorC).submitEncryptedBid(ctx.dealId, bidC.encrypted);

    await expect(ctx.parity.connect(ctx.vendorA).triggerRanking(ctx.dealId))
      .to.emit(ctx.parity, "RankingTriggered")
      .withArgs(ctx.dealId, 3);

    const handleA = await ctx.parity.connect(ctx.vendorA).getMyPercentileHandle(ctx.dealId);
    const handleB = await ctx.parity.connect(ctx.vendorB).getMyPercentileHandle(ctx.dealId);
    const handleC = await ctx.parity.connect(ctx.vendorC).getMyPercentileHandle(ctx.dealId);

    const pctA = await bidA.client.decryptForView(handleA, FheTypes.Uint8).execute();
    const pctB = await bidB.client.decryptForView(handleB, FheTypes.Uint8).execute();
    const pctC = await bidC.client.decryptForView(handleC, FheTypes.Uint8).execute();

    expect(pctA).to.equal(50n);
    expect(pctB).to.equal(0n);
    expect(pctC).to.equal(100n);
  });

  it("preserves ties", async function () {
    const ctx = await createAndJoinThree();
    const bidA = await encryptedBid(100n, ctx.vendorA);
    const bidB = await encryptedBid(100n, ctx.vendorB);
    const bidC = await encryptedBid(50n, ctx.vendorC);

    await ctx.parity.connect(ctx.vendorA).submitEncryptedBid(ctx.dealId, bidA.encrypted);
    await ctx.parity.connect(ctx.vendorB).submitEncryptedBid(ctx.dealId, bidB.encrypted);
    await ctx.parity.connect(ctx.vendorC).submitEncryptedBid(ctx.dealId, bidC.encrypted);
    await ctx.parity.connect(ctx.vendorB).triggerRanking(ctx.dealId);

    const handleA = await ctx.parity.connect(ctx.vendorA).getMyPercentileHandle(ctx.dealId);
    const handleB = await ctx.parity.connect(ctx.vendorB).getMyPercentileHandle(ctx.dealId);
    const handleC = await ctx.parity.connect(ctx.vendorC).getMyPercentileHandle(ctx.dealId);

    const pctA = await bidA.client.decryptForView(handleA, FheTypes.Uint8).execute();
    const pctB = await bidB.client.decryptForView(handleB, FheTypes.Uint8).execute();
    const pctC = await bidC.client.decryptForView(handleC, FheTypes.Uint8).execute();

    expect(pctA).to.equal(pctB);
    expect(pctA).to.equal(100n);
    expect(pctC).to.equal(0n);
  });

  it("blocks another participant from reading your result handle", async function () {
    const ctx = await createAndJoinThree();
    const bidA = await encryptedBid(120n, ctx.vendorA);
    const bidB = await encryptedBid(98n, ctx.vendorB);
    const bidC = await encryptedBid(135n, ctx.vendorC);

    await ctx.parity.connect(ctx.vendorA).submitEncryptedBid(ctx.dealId, bidA.encrypted);
    await ctx.parity.connect(ctx.vendorB).submitEncryptedBid(ctx.dealId, bidB.encrypted);
    await ctx.parity.connect(ctx.vendorC).submitEncryptedBid(ctx.dealId, bidC.encrypted);
    await ctx.parity.connect(ctx.vendorC).triggerRanking(ctx.dealId);

    await expect(
      ctx.parity.connect(ctx.vendorB).getPercentileHandleFor(ctx.dealId, ctx.vendorA.address)
    ).to.be.revertedWithCustomError(ctx.parity, "NotAuthorized");
  });

  it("does not emit sensitive plaintext values", async function () {
    const ctx = await createAndJoinThree();
    const { encrypted } = await encryptedBid(120000n, ctx.vendorA);
    const tx = await ctx.parity.connect(ctx.vendorA).submitEncryptedBid(ctx.dealId, encrypted);
    const receipt = await tx.wait();
    const serializedLogs = JSON.stringify(receipt?.logs ?? []);

    expect(serializedLogs).to.not.include("120000");
    expect(serializedLogs).to.not.include("98000");
    expect(serializedLogs).to.not.include("135000");
  });

  it("does not contain allowPublic in contract source", async function () {
    const fs = await import("node:fs/promises");
    const source = await fs.readFile("contracts/Parity.sol", "utf8");
    expect(source).to.not.include("allowPublic");
  });
});
