import { FastifyInstance } from "fastify";

export async function registerHealthRoute(server: FastifyInstance) {
  server.get("/health", async () => ({
    ok: true,
    service: "parity-backend",
    privacyCriticalPath: "contract-only"
  }));
}
