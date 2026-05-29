import { PrismaClient } from "../../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

declare global {
  // eslint-disable-next-line vars-on-top, no-var
  var prisma: PrismaClient | undefined;
}

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("Missing DATABASE_URL environment variable for Prisma client");
}

const prisma =
  globalThis.prisma ??
  new PrismaClient({
    adapter: new PrismaPg(databaseUrl),
  });
if (process.env.NODE_ENV !== "production") globalThis.prisma = prisma;

export default prisma;
