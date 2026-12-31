import type { HelloResponse } from "@bank/shared/hello";
import { Hono } from "hono";

export const hello = new Hono();

hello.get("/", (c) => {
  return c.json({ message: "Hello world!" } satisfies HelloResponse);
});
