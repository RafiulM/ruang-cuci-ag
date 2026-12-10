import "server-only";
import { desc, eq, ilike, or } from "drizzle-orm";
import { db } from "@/db";
import { customers } from "@/db/schema";
import { ApiError } from "@/lib/api";
import { escapeLikePattern, normalizePhone } from "@/lib/laundry";
import { getPgErrorCode } from "@/lib/pg-error";
import type {
  CreateCustomerInput,
  ListCustomersInput,
  UpdateCustomerInput,
} from "@/validators/customers";

const customerFields = {
  id: customers.id,
  name: customers.name,
  phone: customers.phone,
  address: customers.address,
  notes: customers.notes,
  createdAt: customers.createdAt,
  updatedAt: customers.updatedAt,
};

export async function listCustomers({
  search,
  limit,
  offset,
}: ListCustomersInput) {
  const trimmed = search?.trim();
  const whereClause = trimmed
    ? (() => {
        const pattern = `%${escapeLikePattern(trimmed)}%`;
        const normalized = normalizePhone(trimmed);
        return normalized.length > 0
          ? or(
              ilike(customers.name, pattern),
              ilike(customers.phone, pattern),
              ilike(
                customers.phoneNormalized,
                `%${escapeLikePattern(normalized)}%`,
              ),
            )
          : or(ilike(customers.name, pattern), ilike(customers.phone, pattern));
      })()
    : undefined;

  const rows = await db
    .select(customerFields)
    .from(customers)
    .where(whereClause)
    .orderBy(desc(customers.createdAt), desc(customers.id))
    .limit(limit + 1)
    .offset(offset);

  return {
    data: rows.slice(0, limit),
    meta: { limit, offset, hasMore: rows.length > limit },
  };
}

export async function getCustomer(id: string) {
  const [customer] = await db
    .select(customerFields)
    .from(customers)
    .where(eq(customers.id, id))
    .limit(1);
  return customer;
}

export async function createCustomer(input: CreateCustomerInput) {
  const [customer] = await db
    .insert(customers)
    .values({
      name: input.name,
      phone: input.phone,
      phoneNormalized: normalizePhone(input.phone),
      address: input.address ?? null,
      notes: input.notes ?? null,
    })
    .returning(customerFields);
  return customer;
}

export async function updateCustomer(id: string, input: UpdateCustomerInput) {
  const updates: Partial<typeof customers.$inferInsert> = {};
  if (input.name !== undefined) updates.name = input.name;
  if (input.phone !== undefined) {
    updates.phone = input.phone;
    updates.phoneNormalized = normalizePhone(input.phone);
  }
  if (input.address !== undefined) updates.address = input.address;
  if (input.notes !== undefined) updates.notes = input.notes;

  const [customer] = await db
    .update(customers)
    .set(updates)
    .where(eq(customers.id, id))
    .returning(customerFields);
  return customer;
}

export async function deleteCustomer(id: string) {
  try {
    const [deleted] = await db
      .delete(customers)
      .where(eq(customers.id, id))
      .returning({ id: customers.id });
    return Boolean(deleted);
  } catch (error) {
    if (getPgErrorCode(error) === "23503") {
      throw new ApiError(
        409,
        "CUSTOMER_IN_USE",
        "Customer cannot be deleted because they have existing orders.",
      );
    }
    throw error;
  }
}
