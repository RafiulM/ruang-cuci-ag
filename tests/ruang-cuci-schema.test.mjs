import test from "node:test";
import assert from "node:assert/strict";
import { Pool } from "pg";

test("Ruang Cuci PostgreSQL tables enforce check, unique, and foreign key constraints", async () => {
  const url = process.env.STARTER_TEST_DATABASE_URL;
  assert.ok(
    url && process.env.STARTER_TEST_RUN?.startsWith("starter-pg-test-"),
    "Run npm test to create an isolated database.",
  );

  const db = new Pool({
    connectionString: url,
    max: 1,
    connectionTimeoutMillis: 5000,
  });

  try {
    await db.query('INSERT INTO "user" (id, name, email) VALUES ($1, $2, $3)', [
      "staff-1",
      "Staff Satu",
      "staff-schema@example.com",
    ]);

    const {
      rows: [customer],
    } = await db.query(
      "INSERT INTO customers (name, phone, phone_normalized) VALUES ($1, $2, $3) RETURNING id",
      ["Budi Santoso", "0812-3456-7890", "081234567890"],
    );

    const {
      rows: [service],
    } = await db.query(
      "INSERT INTO services (name, unit, price, estimated_days) VALUES ($1, $2, $3, $4) RETURNING id",
      ["Cuci Kering Setrika", "kg", 8000, 2],
    );

    // Invalid unit rejected by check constraint.
    await assert.rejects(
      db.query(
        "INSERT INTO services (name, unit, price, estimated_days) VALUES ($1, $2, $3, $4)",
        ["Invalid Unit", "liter", 5000, 1],
      ),
      { code: "23514" },
    );

    // Negative price rejected by check constraint.
    await assert.rejects(
      db.query(
        "INSERT INTO services (name, unit, price, estimated_days) VALUES ($1, $2, $3, $4)",
        ["Negative Price", "kg", -100, 1],
      ),
      { code: "23514" },
    );

    const {
      rows: [order],
    } = await db.query(
      "INSERT INTO orders (order_code, customer_id, staff_id, total_amount) VALUES ($1, $2, $3, $4) RETURNING id, status, payment_status",
      ["LDY-261210-TEST01", customer.id, "staff-1", 28000],
    );
    assert.equal(order.status, "diterima");
    assert.equal(order.payment_status, "belum_lunas");

    // Duplicate order_code rejected.
    await assert.rejects(
      db.query(
        "INSERT INTO orders (order_code, customer_id, staff_id, total_amount) VALUES ($1, $2, $3, $4)",
        ["LDY-261210-TEST01", customer.id, "staff-1", 28000],
      ),
      { code: "23505" },
    );

    // Invalid order status rejected.
    await assert.rejects(
      db.query(
        "INSERT INTO orders (order_code, customer_id, staff_id, status, total_amount) VALUES ($1, $2, $3, $4, $5)",
        ["LDY-261210-TEST02", customer.id, "staff-1", "unknown_status", 10000],
      ),
      { code: "23514" },
    );

    await db.query(
      "INSERT INTO order_items (order_id, service_id, service_name, unit, qty, unit_price, subtotal) VALUES ($1, $2, $3, $4, $5, $6, $7)",
      [order.id, service.id, "Cuci Kering Setrika", "kg", "3.50", 8000, 28000],
    );

    // Zero qty rejected.
    await assert.rejects(
      db.query(
        "INSERT INTO order_items (order_id, service_id, service_name, unit, qty, unit_price, subtotal) VALUES ($1, $2, $3, $4, $5, $6, $7)",
        [order.id, service.id, "Cuci Kering Setrika", "kg", "0", 8000, 0],
      ),
      { code: "23514" },
    );

    await db.query(
      "INSERT INTO order_status_history (order_id, status, changed_by, note) VALUES ($1, $2, $3, $4)",
      [order.id, "diterima", "staff-1", "Pesanan diterima"],
    );

    const {
      rows: [invoice],
    } = await db.query(
      "INSERT INTO invoices (invoice_number, order_id, total_amount) VALUES ($1, $2, $3) RETURNING id",
      ["INV-261210-TEST01", order.id, 28000],
    );

    // 1:1 order -> invoice uniqueness enforced.
    await assert.rejects(
      db.query(
        "INSERT INTO invoices (invoice_number, order_id, total_amount) VALUES ($1, $2, $3)",
        ["INV-261210-TEST02", order.id, 28000],
      ),
      { code: "23505" },
    );

    await db.query(
      "INSERT INTO payments (invoice_id, amount, method, received_by) VALUES ($1, $2, $3, $4)",
      [invoice.id, 28000, "tunai", "staff-1"],
    );

    // Invalid payment method rejected.
    await assert.rejects(
      db.query(
        "INSERT INTO payments (invoice_id, amount, method, received_by) VALUES ($1, $2, $3, $4)",
        [invoice.id, 1000, "crypto", "staff-1"],
      ),
      { code: "23514" },
    );

    // Deleting a customer or service referenced by orders is restricted.
    await assert.rejects(
      db.query("DELETE FROM customers WHERE id = $1", [customer.id]),
      { code: "23503" },
    );
    await assert.rejects(
      db.query("DELETE FROM services WHERE id = $1", [service.id]),
      { code: "23503" },
    );

    // Deleting order cascades to order_items, order_status_history, invoices, payments.
    await db.query("DELETE FROM orders WHERE id = $1", [order.id]);
    assert.equal(
      (await db.query("SELECT count(*)::int AS count FROM order_items")).rows[0]
        .count,
      0,
    );
    assert.equal(
      (await db.query("SELECT count(*)::int AS count FROM invoices")).rows[0]
        .count,
      0,
    );
    assert.equal(
      (await db.query("SELECT count(*)::int AS count FROM payments")).rows[0]
        .count,
      0,
    );
    assert.equal(
      (
        await db.query(
          "SELECT count(*)::int AS count FROM order_status_history",
        )
      ).rows[0].count,
      0,
    );

    // Clean up remaining rows so tests stay independent.
    await db.query("DELETE FROM services WHERE id = $1", [service.id]);
    await db.query("DELETE FROM customers WHERE id = $1", [customer.id]);
    await db.query('DELETE FROM "user" WHERE id = $1', ["staff-1"]);
  } finally {
    await db.end();
  }
});
