import { Prisma, PrismaClient } from "@prisma/client";

// Neon's free compute sleeps when idle and closes idle connections. The first query after that can
// fail with a connection error before it ran; retry those (and only those) twice, with a short wait.
const RETRY_CODES = new Set(["P1001", "P1002", "P1017"]);
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function errorCode(e: unknown): string | undefined {
  if (e instanceof Prisma.PrismaClientKnownRequestError) return e.code;
  if (e instanceof Prisma.PrismaClientInitializationError) return e.errorCode;
  return undefined;
}

function create() {
  return new PrismaClient().$extends({
    query: {
      async $allOperations({ args, query }) {
        for (let attempt = 0; ; attempt++) {
          try {
            return await query(args);
          } catch (e) {
            const code = errorCode(e);
            if (!code || !RETRY_CODES.has(code) || attempt >= 2) throw e;
            await wait(400 * (attempt + 1));
          }
        }
      },
    },
  });
}

type Db = ReturnType<typeof create>;
const globalForPrisma = globalThis as unknown as { prisma?: Db };

export const db = globalForPrisma.prisma ?? create();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
