import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "#app/generated/prisma/client";
import { env } from "#app/lib/env";

const adapter = new PrismaPg({ connectionString: env.DATABASE_URL });
export const db = new PrismaClient({ adapter });

function migrationCheck(...args: string[]) {
  const cli = fileURLToPath(import.meta.resolve("prisma/build/index.js"));
  const result = spawnSync(process.execPath, [cli, "migrate", ...args], {
    cwd: new URL("../../", import.meta.url),
    timeout: 30_000,
    encoding: "utf8",
  });
  return result;
}

function checkFailure(result: ReturnType<typeof migrationCheck>) {
  if (result.error) {
    const error = result.error as NodeJS.ErrnoException;
    return error.code === "ETIMEDOUT"
      ? "The Prisma check timed out after 30 seconds."
      : "The Prisma check could not start.";
  }

  // Only log Prisma's error code, never its output: it may contain a connection URL.
  const output = `${result.stdout ?? ""}\n${result.stderr ?? ""}`;
  const code = output.match(/\bP\d{4}\b/)?.[0];
  if (code) return `Prisma reported error ${code}.`;
  if (output.includes("not yet been applied")) return "There are pending migrations.";
  if (output.includes("not managed by Prisma Migrate")) {
    return "The database is not initialized for Prisma migrations.";
  }
  return "Prisma reported a migration or database error.";
}

export function checkDatabase() {
  const status = migrationCheck("status");
  if (status.status !== 0) {
    throw new Error(
      `${checkFailure(status)} Check Postgres with \`mise run db:up\` and migrations with \`mise run migrate:status\`. Apply pending migrations with \`mise run migrate:up\`.`,
    );
  }

  // Migration history alone won't catch manual edits to the database.
  const diff = migrationCheck(
    "diff",
    "--from-config-datasource",
    "--to-schema",
    "prisma/schema.prisma",
    "--exit-code",
  );
  if (diff.status === 2) {
    throw new Error("The database differs from schema.prisma. Check your schema and migrations.");
  }
  if (diff.status !== 0) {
    throw new Error(
      `${checkFailure(diff)} Prisma could not compare the database with schema.prisma.`,
    );
  }
}
