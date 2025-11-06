import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis;

const prisma = globalForPrisma._prisma_client_ ?? new PrismaClient();

if (process.env.NODE_ENV === 'development') {
  globalForPrisma._prisma_client_ = prisma;
}

export default prisma;