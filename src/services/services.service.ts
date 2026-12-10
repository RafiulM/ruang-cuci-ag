import "server-only";
import { and, asc, desc, eq, ilike } from "drizzle-orm";
import { db } from "@/db";
import { services } from "@/db/schema";
import { ApiError } from "@/lib/api";
import { escapeLikePattern } from "@/lib/laundry";
import { getPgErrorCode } from "@/lib/pg-error";
import type {
  CreateServiceInput,
  ListServicesInput,
  UpdateServiceInput,
} from "@/validators/services";

const serviceFields = {
  id: services.id,
  name: services.name,
  unit: services.unit,
  price: services.price,
  estimatedDays: services.estimatedDays,
  isActive: services.isActive,
  createdAt: services.createdAt,
  updatedAt: services.updatedAt,
};

export async function listServices({
  isActive,
  search,
  limit,
  offset,
}: ListServicesInput) {
  const conditions = [];
  if (isActive !== undefined) {
    conditions.push(eq(services.isActive, isActive));
  }
  const trimmed = search?.trim();
  if (trimmed) {
    conditions.push(ilike(services.name, `%${escapeLikePattern(trimmed)}%`));
  }

  const rows = await db
    .select(serviceFields)
    .from(services)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(services.isActive), asc(services.name), desc(services.id))
    .limit(limit + 1)
    .offset(offset);

  return {
    data: rows.slice(0, limit),
    meta: { limit, offset, hasMore: rows.length > limit },
  };
}

export async function getService(id: string) {
  const [service] = await db
    .select(serviceFields)
    .from(services)
    .where(eq(services.id, id))
    .limit(1);
  return service;
}

export async function createService(input: CreateServiceInput) {
  const [service] = await db
    .insert(services)
    .values({
      name: input.name,
      unit: input.unit,
      price: input.price,
      estimatedDays: input.estimatedDays,
      isActive: input.isActive,
    })
    .returning(serviceFields);
  return service;
}

export async function updateService(id: string, input: UpdateServiceInput) {
  const updates: Partial<typeof services.$inferInsert> = {};
  if (input.name !== undefined) updates.name = input.name;
  if (input.unit !== undefined) updates.unit = input.unit;
  if (input.price !== undefined) updates.price = input.price;
  if (input.estimatedDays !== undefined)
    updates.estimatedDays = input.estimatedDays;
  if (input.isActive !== undefined) updates.isActive = input.isActive;

  const [service] = await db
    .update(services)
    .set(updates)
    .where(eq(services.id, id))
    .returning(serviceFields);
  return service;
}

export async function deleteService(id: string) {
  try {
    const [deleted] = await db
      .delete(services)
      .where(eq(services.id, id))
      .returning({ id: services.id });
    return Boolean(deleted);
  } catch (error) {
    if (getPgErrorCode(error) === "23503") {
      throw new ApiError(
        409,
        "SERVICE_IN_USE",
        "Service cannot be deleted because it is used in existing orders. Deactivate it instead.",
      );
    }
    throw error;
  }
}
