import cors from "@fastify/cors";
import Fastify, { FastifyInstance } from "fastify";
import { registerAiRoutes } from "./routes/ai.js";
import { registerDealTagRoutes } from "./routes/dealTags.js";
import { registerHealthRoute } from "./routes/health.js";
import { privacyGuard } from "./lib/validation.js";

export async function buildServer(): Promise<FastifyInstance> {
  const server = Fastify({
    logger: process.env.NODE_ENV === "test" ? false : true
  });

  await server.register(cors, {
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
    methods: ["GET", "POST", "OPTIONS"]
  });

  server.addHook("preValidation", async (request, reply) => {
    const violation = privacyGuard(request.body);
    if (violation) {
      return reply.code(400).send({
        error: "privacy_policy_violation",
        message: `Private bid/result field rejected: ${violation.path}`
      });
    }
  });

  server.setErrorHandler((error, _request, reply) => {
    const appError = error as Error & { statusCode?: number };
    const statusCode = appError.statusCode && appError.statusCode >= 400 ? appError.statusCode : 500;
    const safeMessage = statusCode >= 500 ? "Internal server error" : appError.message;
    reply.code(statusCode).send({
      error: statusCode >= 500 ? "internal_error" : "request_error",
      message: safeMessage
    });
  });

  await registerHealthRoute(server);
  await registerDealTagRoutes(server);
  await registerAiRoutes(server);

  return server;
}
