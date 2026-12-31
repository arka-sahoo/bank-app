import pino from "pino";
import { env } from "#app/lib/env";

export const logger = pino({
  enabled: env.NODE_ENV !== "test",
  ...(env.NODE_ENV === "development" && {
    transport: { target: "pino-pretty", options: { ignore: "pid,hostname" } },
  }),
});
