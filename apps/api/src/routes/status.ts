import { Hono } from "hono";

export const status = new Hono();

status.get("/", (c) => c.json({ status: "ok" }));