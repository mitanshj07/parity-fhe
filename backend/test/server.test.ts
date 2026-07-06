import { describe, it, expect, beforeEach } from "vitest";
import { buildServer } from "../src/server.js";
import { resetMemoryStore } from "../src/lib/supabase.js";

const deal = {
  contractDealId: "0x1111111111111111111111111111111111111111111111111111111111111111",
  label: "Pudgy Penguins - Floor Confidence - Q3",
  normalizedLabel: "pudgy penguins floor confidence q3",
  creatorWallet: "0x1111111111111111111111111111111111111111",
  threshold: 3,
  maxPool: 5
};

describe("backend", () => {
  beforeEach(() => {
    process.env.NODE_ENV = "test";
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    resetMemoryStore();
  });

  it("returns health", async () => {
    const server = await buildServer();
    const res = await server.inject({ method: "GET", url: "/health" });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ ok: true });
    await server.close();
  });

  it("creates and lists metadata-only deal tags", async () => {
    const server = await buildServer();
    const createRes = await server.inject({
      method: "POST",
      url: "/api/deal-tags",
      payload: deal
    });
    expect(createRes.statusCode).toBe(201);
    expect(createRes.json().deal).not.toHaveProperty("bid");
    expect(createRes.json().deal).not.toHaveProperty("percentile");

    const listRes = await server.inject({ method: "GET", url: "/api/deal-tags" });
    expect(listRes.statusCode).toBe(200);
    expect(listRes.json().deals).toHaveLength(1);
    await server.close();
  });

  it("joins a deal tag", async () => {
    const server = await buildServer();
    await server.inject({ method: "POST", url: "/api/deal-tags", payload: deal });
    const res = await server.inject({
      method: "POST",
      url: `/api/deal-tags/${deal.contractDealId}/join`,
      payload: { walletAddress: "0x2222222222222222222222222222222222222222" }
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().deal.participantCount).toBe(1);
    await server.close();
  });

  it("rejects forbidden private fields before route logic", async () => {
    const server = await buildServer();
    const res = await server.inject({
      method: "POST",
      url: "/api/ai/interpret-result",
      payload: {
        resultType: "percentile",
        value: 73,
        category: "NFT holder signal",
        bid: 1250000
      }
    });
    expect(res.statusCode).toBe(400);
    expect(res.json().error).toBe("privacy_policy_violation");
    await server.close();
  });

  it("normalizes public labels without private data", async () => {
    const server = await buildServer();
    const res = await server.inject({
      method: "POST",
      url: "/api/ai/normalize-tag",
      payload: {
        newLabel: "Pudgy Penguins floor confidence Q3",
        existingLabels: ["Pudgy Penguins - Floor Confidence - Q3", "Azuki whale conviction Q3"]
      }
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().suggestedMatch).toBe("Pudgy Penguins - Floor Confidence - Q3");
    expect(res.json().sanitizedPayload).not.toHaveProperty("bid");
    await server.close();
  });

  it("interprets only caller-owned revealed result data", async () => {
    const server = await buildServer();
    const res = await server.inject({
      method: "POST",
      url: "/api/ai/interpret-result",
      payload: {
        resultType: "percentile",
        value: 73,
        category: "NFT holder signal"
      }
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().interpretation).toContain("percentile");
    expect(res.json().sanitizedPayload).toEqual({
      resultType: "percentile",
      value: 73,
      category: "NFT holder signal"
    });
    await server.close();
  });

  it("fails strict schema validation", async () => {
    const server = await buildServer();
    const res = await server.inject({
      method: "POST",
      url: "/api/ai/normalize-tag",
      payload: {
        newLabel: "Pudgy Penguins floor confidence Q3",
        existingLabels: [],
        extra: "not allowed"
      }
    });
    expect(res.statusCode).toBe(400);
    await server.close();
  });
});
