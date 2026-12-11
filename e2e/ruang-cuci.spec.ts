import { randomUUID } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { expect, test, type APIRequestContext } from "@playwright/test";

const origin = "http://localhost:3101";
const headers = { Origin: origin };

async function signUpStaff(
  client: APIRequestContext,
  name = "Staff Ruang Cuci",
) {
  const data = {
    name,
    email: `staff-${randomUUID()}@example.com`,
    password: "RuangCuci-password-123!",
  };
  let response = await client.post("/api/auth/sign-up/email", {
    headers,
    data,
  });
  if (response.status() === 429) {
    const seconds = Number(response.headers()["retry-after"] || 10);
    expect(Number.isFinite(seconds) && seconds >= 0 && seconds <= 10).toBe(
      true,
    );
    await delay((seconds + 0.1) * 1000);
    response = await client.post("/api/auth/sign-up/email", { headers, data });
  }
  expect(response.status()).toBe(200);
  return data;
}

test("all staff endpoints reject anonymous requests with 401 and private no-store", async ({
  request,
}) => {
  const id = randomUUID();
  const routes: Array<[string, string]> = [
    ["GET", "/api/customers"],
    ["POST", "/api/customers"],
    ["GET", `/api/customers/${id}`],
    ["PATCH", `/api/customers/${id}`],
    ["DELETE", `/api/customers/${id}`],
    ["GET", "/api/services"],
    ["POST", "/api/services"],
    ["GET", `/api/services/${id}`],
    ["PATCH", `/api/services/${id}`],
    ["DELETE", `/api/services/${id}`],
    ["GET", "/api/orders"],
    ["POST", "/api/orders"],
    ["GET", `/api/orders/${id}`],
    ["PATCH", `/api/orders/${id}`],
    ["PATCH", `/api/orders/${id}/status`],
    ["GET", "/api/invoices"],
    ["GET", `/api/invoices/${id}`],
    ["PATCH", `/api/invoices/${id}`],
    ["POST", `/api/invoices/${id}/payments`],
    ["GET", "/api/outlet-settings"],
    ["PATCH", "/api/outlet-settings"],
    ["GET", "/api/dashboard/summary"],
    ["GET", "/api/dashboard/service-earnings"],
    ["GET", "/api/reports"],
  ];

  for (const [method, url] of routes) {
    const response = await request.fetch(url, { method, headers });
    expect(response.status(), `${method} ${url}`).toBe(401);
    expect(await response.json()).toEqual({
      error: { code: "UNAUTHORIZED", message: "Sign in to continue." },
    });
    expect(response.headers()["cache-control"]).toContain("no-store");
  }
});

test("customers and services CRUD, validation, origin checks, and delete protection", async ({
  request,
}) => {
  await signUpStaff(request);

  // Reject unsafe origin on mutation.
  const badOrigin = await request.post("/api/customers", {
    headers: { Origin: "https://evil.example" },
    data: { name: "Blocked", phone: "081234567890" },
  });
  expect(badOrigin.status()).toBe(403);
  expect((await badOrigin.json()).error.code).toBe("FORBIDDEN_ORIGIN");

  // Reject invalid customer payloads & unknown fields.
  for (const data of [
    {},
    { name: "   ", phone: "08123456789" },
    { name: "Valid", phone: "123" },
    { name: "Valid", phone: "08123456789", extraField: true },
  ]) {
    const res = await request.post("/api/customers", { headers, data });
    expect(res.status()).toBe(422);
    expect((await res.json()).error.code).toBe("VALIDATION_ERROR");
  }

  // Create customer with Indonesian +62 formatting.
  const createdCustomerRes = await request.post("/api/customers", {
    headers,
    data: {
      name: "  Siti Rahma  ",
      phone: "+62 812-3456-7890",
      address: "Jl. Melati No. 12",
      notes: "Jangan pakai pewangi",
    },
  });
  expect(createdCustomerRes.status()).toBe(201);
  const { data: customer } = await createdCustomerRes.json();
  expect(customer.name).toBe("Siti Rahma");
  expect(customer.phone).toBe("+62 812-3456-7890");
  expect(customer).not.toHaveProperty("phoneNormalized");
  expect(createdCustomerRes.headers().location).toBe(
    `/api/customers/${customer.id}`,
  );

  // Search by normalized phone format.
  const searchRes = await request.get("/api/customers?search=081234567890");
  expect(searchRes.status()).toBe(200);
  const searchBody = await searchRes.json();
  expect(
    searchBody.data.some((c: { id: string }) => c.id === customer.id),
  ).toBe(true);

  // Partial update customer.
  const updatedCustomerRes = await request.patch(
    `/api/customers/${customer.id}`,
    {
      headers,
      data: { notes: "Pakai pewangi lavender" },
    },
  );
  expect(updatedCustomerRes.status()).toBe(200);
  expect((await updatedCustomerRes.json()).data.notes).toBe(
    "Pakai pewangi lavender",
  );

  // Create services (kg & pcs) + inactive service.
  const svcKgRes = await request.post("/api/services", {
    headers,
    data: {
      name: "Cuci Kering Setrika",
      unit: "kg",
      price: 8000,
      estimatedDays: 2,
    },
  });
  expect(svcKgRes.status()).toBe(201);
  const { data: svcKg } = await svcKgRes.json();

  const svcInactiveRes = await request.post("/api/services", {
    headers,
    data: {
      name: "Layanan Lama",
      unit: "pcs",
      price: 15000,
      estimatedDays: 3,
      isActive: false,
    },
  });
  expect(svcInactiveRes.status()).toBe(201);
  const { data: svcInactive } = await svcInactiveRes.json();

  // Filter active services only.
  const activeServices = await (
    await request.get("/api/services?isActive=true")
  ).json();
  expect(
    activeServices.data.some((s: { id: string }) => s.id === svcKg.id),
  ).toBe(true);
  expect(
    activeServices.data.some((s: { id: string }) => s.id === svcInactive.id),
  ).toBe(false);

  // Ordering an inactive service fails with 422.
  const inactiveOrderRes = await request.post("/api/orders", {
    headers,
    data: {
      customerId: customer.id,
      items: [{ serviceId: svcInactive.id, qty: 1 }],
    },
  });
  expect(inactiveOrderRes.status()).toBe(422);
  expect((await inactiveOrderRes.json()).error.code).toBe("SERVICE_INACTIVE");

  // Delete unused inactive service succeeds with 204.
  const delUnusedSvc = await request.delete(`/api/services/${svcInactive.id}`, {
    headers,
  });
  expect(delUnusedSvc.status()).toBe(204);

  // Create order using svcKg + customer, then verify neither can be hard-deleted (409).
  const orderRes = await request.post("/api/orders", {
    headers,
    data: {
      customerId: customer.id,
      items: [{ serviceId: svcKg.id, qty: 2.5 }],
    },
  });
  expect(orderRes.status()).toBe(201);

  const delUsedCustomer = await request.delete(
    `/api/customers/${customer.id}`,
    { headers },
  );
  expect(delUsedCustomer.status()).toBe(409);
  expect((await delUsedCustomer.json()).error.code).toBe("CUSTOMER_IN_USE");

  const delUsedService = await request.delete(`/api/services/${svcKg.id}`, {
    headers,
  });
  expect(delUsedService.status()).toBe(409);
  expect((await delUsedService.json()).error.code).toBe("SERVICE_IN_USE");
});

test("full laundry order lifecycle, invoice payments, public tracking, outlet settings, and reports", async ({
  request,
  playwright,
}) => {
  await signUpStaff(request, "Admin Outlet");

  // Configure outlet settings.
  const outletPatch = await request.patch("/api/outlet-settings", {
    headers,
    data: {
      name: "Ruang Cuci Melati",
      address: "Jl. Kenanga 5, Bandung",
      phone: "0811-2233-4455",
      invoiceFooter: "Terima kasih sudah mencuci di Ruang Cuci Melati!",
    },
  });
  expect(outletPatch.status()).toBe(200);
  expect((await outletPatch.json()).data.name).toBe("Ruang Cuci Melati");

  // Create customer & 2 services.
  const { data: customer } = await (
    await request.post("/api/customers", {
      headers,
      data: {
        name: "Andi Wijaya",
        phone: "0813-9876-5432",
        address: "Komplek Asri Blok B2",
      },
    })
  ).json();

  const { data: svcKiloan } = await (
    await request.post("/api/services", {
      headers,
      data: {
        name: "Cuci Setrika Express",
        unit: "kg",
        price: 10000,
        estimatedDays: 1,
      },
    })
  ).json();

  const { data: svcBedCover } = await (
    await request.post("/api/services", {
      headers,
      data: {
        name: "Bed Cover Besar",
        unit: "pcs",
        price: 25000,
        estimatedDays: 3,
      },
    })
  ).json();

  // Create order: 3.5 kg x 10.000 (35.000) + 1 pcs x 25.000 (25.000) = 60.000.
  const createOrderRes = await request.post("/api/orders", {
    headers,
    data: {
      customerId: customer.id,
      items: [
        { serviceId: svcKiloan.id, qty: 3.5 },
        { serviceId: svcBedCover.id, qty: 1 },
      ],
      notes: "Pisahkan baju putih",
    },
  });
  expect(createOrderRes.status()).toBe(201);
  const { data: order } = await createOrderRes.json();
  expect(order.orderCode).toMatch(/^LDY-\d{6}-[23456789A-HJ-NP-Z]{6}$/);
  expect(order.invoice.invoiceNumber).toMatch(
    /^INV-\d{6}-[23456789A-HJ-NP-Z]{6}$/,
  );
  expect(order.status).toBe("diterima");
  expect(order.paymentStatus).toBe("belum_lunas");
  expect(order.totalAmount).toBe(60000);
  expect(order.items).toHaveLength(2);
  expect(order.statusHistory).toHaveLength(1);
  expect(order.statusHistory[0].status).toBe("diterima");
  expect(order.statusHistory[0].changedByName).toBe("Admin Outlet");
  expect(order.estimatedDone).not.toBeNull();

  // Dashboard summary includes active & unpaid order.
  const summaryBefore = await (
    await request.get("/api/dashboard/summary")
  ).json();
  expect(summaryBefore.data.statusCounts.diterima).toBeGreaterThanOrEqual(1);
  expect(summaryBefore.data.unpaidTotalAmount).toBeGreaterThanOrEqual(60000);

  // Invalid status skip (diterima -> siap_diambil) rejected with 409.
  const badSkip = await request.patch(`/api/orders/${order.id}/status`, {
    headers,
    data: { status: "siap_diambil" },
  });
  expect(badSkip.status()).toBe(409);
  expect((await badSkip.json()).error.code).toBe("INVALID_STATUS_TRANSITION");

  // Valid step-by-step transitions up to siap_diambil.
  for (const nextStatus of ["dicuci", "dikeringkan", "siap_diambil"]) {
    const res = await request.patch(`/api/orders/${order.id}/status`, {
      headers,
      data: { status: nextStatus, note: `Masuk tahap ${nextStatus}` },
    });
    expect(res.status()).toBe(200);
    expect((await res.json()).data.status).toBe(nextStatus);
  }

  // Cannot cancel once siap_diambil.
  const badCancel = await request.patch(`/api/orders/${order.id}/status`, {
    headers,
    data: { status: "dibatalkan" },
  });
  expect(badCancel.status()).toBe(409);

  // Public customer tracking works WITHOUT authentication using either orderCode or invoiceNumber!
  const publicClient = await playwright.request.newContext({ baseURL: origin });
  try {
    // Lookup by orderCode + +62 phone format.
    const trackByOrder = await publicClient.post("/api/tracking", {
      data: { code: order.orderCode.toLowerCase(), phone: "+62 813 9876 5432" },
    });
    expect(trackByOrder.status()).toBe(200);
    expect(trackByOrder.headers()["cache-control"]).toContain("no-store");
    const { data: tracked } = await trackByOrder.json();
    expect(tracked.orderCode).toBe(order.orderCode);
    expect(tracked.invoiceNumber).toBe(order.invoice.invoiceNumber);
    expect(tracked.status).toBe("siap_diambil");
    expect(tracked.totalAmount).toBe(60000);
    expect(tracked.paymentStatus).toBe("belum_lunas");
    expect(tracked.items).toHaveLength(2);
    expect(tracked.statusHistory).toHaveLength(4);
    expect(tracked.outlet.name).toBe("Ruang Cuci Melati");

    // Ensure customer PII & staff identities are NOT leaked publicly.
    expect(tracked).not.toHaveProperty("customer");
    expect(tracked).not.toHaveProperty("staffName");
    expect(tracked.statusHistory[0]).not.toHaveProperty("changedByName");
    expect(tracked.statusHistory[0]).not.toHaveProperty("changedBy");

    // Lookup by invoiceNumber + plain 08xx phone format.
    const trackByInvoice = await publicClient.post("/api/tracking", {
      data: { code: order.invoice.invoiceNumber, phone: "081398765432" },
    });
    expect(trackByInvoice.status()).toBe(200);
    expect((await trackByInvoice.json()).data.orderCode).toBe(order.orderCode);

    // Wrong phone and nonexistent code return identical 404 responses (no enumeration).
    const wrongPhone = await publicClient.post("/api/tracking", {
      data: { code: order.orderCode, phone: "089999999999" },
    });
    const wrongCode = await publicClient.post("/api/tracking", {
      data: { code: "LDY-000000-XXXXXX", phone: "081398765432" },
    });
    expect(wrongPhone.status()).toBe(404);
    expect(wrongCode.status()).toBe(404);
    expect(await wrongPhone.json()).toEqual(await wrongCode.json());
  } finally {
    await publicClient.dispose();
  }

  // Invoice detail includes outlet info, items, and remaining balance.
  const invoiceDetailRes = await request.get(
    `/api/invoices/${order.invoice.id}`,
  );
  expect(invoiceDetailRes.status()).toBe(200);
  const { data: invoiceDetail } = await invoiceDetailRes.json();
  expect(invoiceDetail.remainingAmount).toBe(60000);
  expect(invoiceDetail.outlet.name).toBe("Ruang Cuci Melati");

  // Overpayment rejected with 422.
  const overpay = await request.post(
    `/api/invoices/${order.invoice.id}/payments`,
    {
      headers,
      data: { method: "tunai", amount: 70000 },
    },
  );
  expect(overpay.status()).toBe(422);
  expect((await overpay.json()).error.code).toBe("EXCEEDS_REMAINING");

  // Record partial payment (20.000 tunai) then remaining (40.000 transfer).
  const firstPay = await request.post(
    `/api/invoices/${order.invoice.id}/payments`,
    {
      headers,
      data: { method: "tunai", amount: 20000 },
    },
  );
  expect(firstPay.status()).toBe(201);
  const firstPayBody = await firstPay.json();
  expect(firstPayBody.data.invoice.paymentStatus).toBe("belum_lunas");
  expect(firstPayBody.data.invoice.paidAmount).toBe(20000);
  expect(firstPayBody.data.invoice.remainingAmount).toBe(40000);

  const finalPay = await request.post(
    `/api/invoices/${order.invoice.id}/payments`,
    {
      headers,
      data: { method: "transfer" },
    },
  );
  expect(finalPay.status()).toBe(201);
  const finalPayBody = await finalPay.json();
  expect(finalPayBody.data.payment.amount).toBe(40000);
  expect(finalPayBody.data.invoice.paymentStatus).toBe("lunas");
  expect(finalPayBody.data.invoice.remainingAmount).toBe(0);
  expect(finalPayBody.data.invoice.paidAt).not.toBeNull();

  // Duplicate payment on paid invoice returns 409.
  const dupPay = await request.post(
    `/api/invoices/${order.invoice.id}/payments`,
    {
      headers,
      data: { method: "tunai", amount: 1000 },
    },
  );
  expect(dupPay.status()).toBe(409);
  expect((await dupPay.json()).error.code).toBe("ALREADY_PAID");

  // Mark order as sudah_diambil; verify completedAt & moves to history scope.
  const pickedUp = await request.patch(`/api/orders/${order.id}/status`, {
    headers,
    data: { status: "sudah_diambil" },
  });
  expect(pickedUp.status()).toBe(200);
  const { data: completedOrder } = await pickedUp.json();
  expect(completedOrder.completedAt).not.toBeNull();
  expect(completedOrder.paymentStatus).toBe("lunas");

  const activeList = await (
    await request.get(`/api/orders?scope=active&search=${order.orderCode}`)
  ).json();
  expect(activeList.data).toHaveLength(0);

  const historyList = await (
    await request.get(`/api/orders?scope=history&search=${order.orderCode}`)
  ).json();
  expect(historyList.data).toHaveLength(1);

  // Toggle invoice back to belum_lunas, then back to lunas via PATCH /api/invoices/:id.
  const markUnpaid = await request.patch(`/api/invoices/${order.invoice.id}`, {
    headers,
    data: { paymentStatus: "belum_lunas" },
  });
  expect(markUnpaid.status()).toBe(200);
  expect((await markUnpaid.json()).data.paymentStatus).toBe("belum_lunas");

  const markPaid = await request.patch(`/api/invoices/${order.invoice.id}`, {
    headers,
    data: { paymentStatus: "lunas", method: "transfer" },
  });
  expect(markPaid.status()).toBe(200);
  const markPaidData = (await markPaid.json()).data;
  expect(markPaidData.paymentStatus).toBe("lunas");
  expect(markPaidData.paidAmount).toBe(60000);

  // Reports endpoint reflects completed order & transfer revenue.
  const reportRes = await request.get("/api/reports");
  expect(reportRes.status()).toBe(200);
  const { data: report } = await reportRes.json();
  expect(report.completedOrders).toBeGreaterThanOrEqual(1);
  expect(report.revenueByMethod.transfer).toBeGreaterThanOrEqual(60000);
  expect(report.totalRevenue).toBeGreaterThanOrEqual(60000);
  expect(report.dailyBreakdown.length).toBeGreaterThanOrEqual(1);

  // Dashboard service earnings endpoint validates query params and allocates earnings per service.
  for (const invalidUrl of [
    "/api/dashboard/service-earnings?days=10",
    "/api/dashboard/service-earnings?days=abc",
    "/api/dashboard/service-earnings?days=7&extra=1",
  ]) {
    const badRes = await request.get(invalidUrl);
    expect(badRes.status(), invalidUrl).toBe(422);
    expect((await badRes.json()).error.code).toBe("VALIDATION_ERROR");
  }

  // Add a second order paid 2 days ago to verify multi-day line points.
  const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
  const twoDaysAgoKey = twoDaysAgo.toISOString().slice(0, 10);
  const { data: pastOrder } = await (
    await request.post("/api/orders", {
      headers,
      data: {
        customerId: customer.id,
        items: [{ serviceId: svcKiloan.id, qty: 2 }],
        intakeDate: twoDaysAgo.toISOString(),
      },
    })
  ).json();
  const pastPay = await request.post(
    `/api/invoices/${pastOrder.invoice.id}/payments`,
    {
      headers,
      data: { method: "tunai", paidAt: twoDaysAgo.toISOString() },
    },
  );
  expect(pastPay.status()).toBe(201);

  const earnings7Res = await request.get(
    "/api/dashboard/service-earnings?days=7",
  );
  expect(earnings7Res.status()).toBe(200);
  expect(earnings7Res.headers()["cache-control"]).toContain("no-store");
  const { data: earnings7 } = await earnings7Res.json();
  expect(earnings7.days).toBe(7);
  expect(earnings7.dates).toHaveLength(7);

  const kiloanSeries = earnings7.services.find(
    (s: { serviceId: string }) => s.serviceId === svcKiloan.id,
  );
  const bedCoverSeries = earnings7.services.find(
    (s: { serviceId: string }) => s.serviceId === svcBedCover.id,
  );
  expect(kiloanSeries).toBeDefined();
  expect(bedCoverSeries).toBeDefined();
  expect(kiloanSeries.totalEarnings).toBe(55000);
  expect(bedCoverSeries.totalEarnings).toBe(25000);
  expect(kiloanSeries.daily).toHaveLength(7);
  expect(
    kiloanSeries.daily.find(
      (d: { date: string; amount: number }) => d.date === twoDaysAgoKey,
    )?.amount,
  ).toBe(20000);

  const earnings30Res = await request.get(
    "/api/dashboard/service-earnings?days=30",
  );
  expect(earnings30Res.status()).toBe(200);
  expect((await earnings30Res.json()).data.dates).toHaveLength(30);

  // Cancelled order cannot accept payments.
  const { data: toCancel } = await (
    await request.post("/api/orders", {
      headers,
      data: {
        customerId: customer.id,
        items: [{ serviceId: svcKiloan.id, qty: 1 }],
      },
    })
  ).json();
  const cancelled = await request.patch(`/api/orders/${toCancel.id}/status`, {
    headers,
    data: { status: "dibatalkan", note: "Pelanggan batal" },
  });
  expect(cancelled.status()).toBe(200);

  const payCancelled = await request.post(
    `/api/invoices/${toCancel.invoice.id}/payments`,
    {
      headers,
      data: { method: "tunai" },
    },
  );
  expect(payCancelled.status()).toBe(409);
  expect((await payCancelled.json()).error.code).toBe("ORDER_CANCELLED");
});
