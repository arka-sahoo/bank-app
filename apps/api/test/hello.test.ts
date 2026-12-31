import { helloResponseSchema } from "@bank/shared/hello";
import { expect, test } from "vitest";
import { app } from "#app/app";

test("GET /api/hello returns the greeting and a request ID", async () => {
  const response = await app.request("/api/hello");

  expect(response.status).toBe(200);
  expect(response.headers.get("X-Request-Id")).toBeTruthy();
  const body = helloResponseSchema.parse(await response.json());
  expect(body.message).toBe("Hello world!");
});
