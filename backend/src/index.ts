import "dotenv/config";
import { buildServer } from "./server.js";

const port = Number(process.env.PORT || 3001);
const host = process.env.HOST || "0.0.0.0";

const server = await buildServer();

try {
  await server.listen({ port, host });
  server.log.info({ port, host }, "Parity backend listening");
} catch (error) {
  server.log.error(error);
  process.exit(1);
}
