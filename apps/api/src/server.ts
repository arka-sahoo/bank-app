import { serve } from "@hono/node-server";
import { app } from "#app/app";
import { checkDatabase, db } from "#app/lib/db";
import { env } from "#app/lib/env";
import { logger } from "#app/lib/logger";

function startServer() {
  checkDatabase();

  const server = serve({ fetch: app.fetch, port: env.PORT, hostname: "127.0.0.1" }, ({ port }) =>
    logger.info({ port }, "API listening"),
  );

  server.on("error", (error) => {
    logger.fatal({ err: error }, "HTTP server failed");
    process.exitCode = 1;
  });

  function shutdown() {
    logger.info("Stopping API");
    server.close(() => {
      db.$disconnect().catch(() => {
        logger.error("Could not close the database connection");
        process.exitCode = 1;
      });
    });
  }

  process.once("SIGTERM", shutdown);
  process.once("SIGINT", shutdown);
}

try {
  startServer();
} catch (error) {
  logger.fatal({ err: error }, "API startup failed");
  process.exitCode = 1;
}
