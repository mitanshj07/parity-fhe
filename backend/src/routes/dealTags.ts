import { FastifyInstance } from "fastify";
import { z } from "zod";
import { createDealTag, joinDealTag, listDealTags } from "../lib/supabase.js";
import { dealTagCreateSchema, joinDealSchema, parseOrThrow } from "../lib/validation.js";

export async function registerDealTagRoutes(server: FastifyInstance) {
  server.get("/api/deal-tags", async () => {
    const deals = await listDealTags();
    return { deals };
  });

  server.post("/api/deal-tags", async (request, reply) => {
    const body = parseOrThrow(dealTagCreateSchema, request.body);
    const deal = await createDealTag(body);
    return reply.code(201).send({ deal });
  });

  server.post("/api/deal-tags/:dealId/join", async (request, reply) => {
    const params = parseOrThrow(dealIdParamSchema, request.params);
    const body = parseOrThrow(joinDealSchema, request.body);
    const deal = await joinDealTag(params.dealId, body.walletAddress);
    return reply.send({ deal });
  });
}

const dealIdParamSchema = z
  .object({
    dealId: z.string().regex(/^0x[a-fA-F0-9]{64}$/, "Expected bytes32 deal id")
  })
  .strict();
