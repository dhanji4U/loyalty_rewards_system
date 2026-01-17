import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Declare a mapping of model names to their delegate
export const models = {
  admin: prisma.admin,
  customer: prisma.customer,
  transaction: prisma.transaction,
  redemption: prisma.redemption,
  redemption_request: prisma.redemptionRequest,
  petrol_pump_admin: prisma.petrolPumpAdmin,
} as const;


type ModelName = keyof typeof models;
type ModelDelegate<T extends ModelName> = (typeof models)[T];

export const getSingleDetails = async <T extends ModelName>(
  model: T,
  where: Parameters<ModelDelegate<T>['findFirst']>[0] // 👈 safer than `findUnique`
) => {
  return await (models[model] as { findFirst: (args: typeof where) => Promise<any> }).findFirst(where);
};

export const getMultipleDetails = async <T extends ModelName>(
  model: T,
  args?: Parameters<ModelDelegate<T>['findMany']>[0]
) => {
  return await (models[model] as any).findMany(args as any);
};

export const singleInsert = async <T extends ModelName>(
  model: T,
  args: Parameters<ModelDelegate<T>['create']>[0]
) => {
  return await (models[model] as { create: (args: any) => Promise<any> }).create(args as any);
};

export const singleUpdate = async <T extends ModelName>(
  model: T,
  args: Parameters<ModelDelegate<T>['update']>[0]
) => {
  return await (models[model] as { update: (args: any) => Promise<any> }).update(args as any);
};

export const singleDelete = async <T extends ModelName>(
  model: T,
  args: Parameters<ModelDelegate<T>['delete']>[0]
) => {
  return await (models[model] as { delete: (args: any) => Promise<any> }).delete(args as any);
};

export const multipleDelete = async <T extends ModelName>(
  model: T,
  args: Parameters<ModelDelegate<T>['deleteMany']>[0]
) => {
  return await (models[model] as { deleteMany: (args: any) => Promise<any> }).deleteMany(args as any);
};

export default prisma;