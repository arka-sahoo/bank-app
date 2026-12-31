import { helloResponseSchema, type HelloResponse } from "@bank/shared/hello";

export async function getHello(): Promise<HelloResponse> {
  const response = await fetch("/api/hello");
  if (!response.ok) {
    throw new Error(`GET /api/hello failed with status ${response.status}`);
  }

  const data: unknown = await response.json();
  return helloResponseSchema.parse(data);
}
