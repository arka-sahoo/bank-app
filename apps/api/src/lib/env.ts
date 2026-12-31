import { config } from "dotenv";
import { z } from "zod";

config({ path: new URL("../../.env", import.meta.url), quiet: true });

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
});

export const env = envSchema.parse(process.env);
