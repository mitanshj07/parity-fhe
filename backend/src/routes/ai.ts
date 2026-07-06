import { FastifyInstance } from "fastify";
import { interpretResult, normalizeTag } from "../lib/ai.js";
import { interpretResultSchema, normalizeTagSchema, parseOrThrow } from "../lib/validation.js";

export async function registerAiRoutes(server: FastifyInstance) {
  server.post("/api/ai/normalize-tag", async (request) => {
    const body = parseOrThrow(normalizeTagSchema, request.body);
    return normalizeTag(body);
  });

  server.post("/api/ai/interpret-result", async (request) => {
    const body = parseOrThrow(interpretResultSchema, request.body);
    return interpretResult(body);
  });
}
