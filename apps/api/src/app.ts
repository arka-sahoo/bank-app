import { Hono } from "hono";
import { requestId } from "hono/request-id";
import { logger } from "#app/lib/logger";
import { requestLogger } from "#app/middlewares/request-logger";
import { hello } from "#app/routes/hello";
import { status } from "#app/routes/status";
import { auth } from "#app/routes/auth";

export const app = new Hono();

app.use(requestId());
app.use(requestLogger);

app.route("/api/hello", hello);
app.route("/api/status", status);
app.route("/api/auth", auth);

app.notFound((c) => {
  return c.json({ error: { code: "NOT_FOUND", message: "Route not found" } }, 404);
});

app.onError((error, c) => {
  logger.error({ requestId: c.get("requestId"), error: error.name }, "Request failed");
  return c.json(
    {
      error: { code: "INTERNAL_SERVER_ERROR", message: "Something went wrong" },
    },
    500,
  );
});
