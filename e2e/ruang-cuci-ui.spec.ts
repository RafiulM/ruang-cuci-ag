import { randomUUID } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { expect, test } from "@playwright/test";

const origin = "http://localhost:3101";

test("staff UI workflow: login, service, intake order, dashboard advance, invoice pay, settings, and public tracking", async ({
  page,
  browser,
  playwright,
}) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  // Anonymous access to /dashboard redirects to /sign-in
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/sign-in$/);

  // Create a staff account via API (handling Better Auth signup rate limit)
  const email = `kasir-${randomUUID()}@example.com`;
  const password = "RuangCuci-password-123!";
  const apiContext = await playwright.request.newContext({ baseURL: origin });
  try {
    const signupPayload = { name: "Dina Kasir", email, password };
    let res = await apiContext.post("/api/auth/sign-up/email", {
      headers: { Origin: origin },
      data: signupPayload,
    });
    if (res.status() === 429) {
      const seconds = Number(res.headers()["retry-after"] || 10);
      await delay((seconds + 0.2) * 1000);
      res = await apiContext.post("/api/auth/sign-up/email", {
        headers: { Origin: origin },
        data: signupPayload,
      });
    }
    expect(res.status()).toBe(200);
  } finally {
    await apiContext.dispose();
  }

  // Sign in via /login UI
  await page.goto("/login");
  await page.getByLabel("Email Staff", { exact: true }).fill(email);
  await page.getByLabel("Kata Sandi", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Masuk ke Dashboard" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(
    page.getByRole("heading", { name: "Dashboard Cucian Masuk" }),
  ).toBeVisible();

  // Configure outlet settings on /pengaturan
  await page.goto("/pengaturan");
  await page.getByLabel("Nama Outlet *").fill("Ruang Cuci Melati UI");
  await page.getByLabel("Alamat Outlet").fill("Jl. Melati Indah No. 14");
  await page
    .getByLabel("Nomor Telepon / WhatsApp Outlet")
    .fill("0811-2233-4455");
  await page.getByRole("button", { name: "Simpan Perubahan" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Identitas outlet disimpan",
  );

  // Add a laundry service on /layanan
  await page.goto("/layanan");
  await page.getByRole("button", { name: "Tambah Layanan" }).first().click();
  await page.getByLabel("Nama Layanan *").fill("Cuci Kering Setrika UI");
  await page.getByLabel("Harga per Satuan (Rupiah) *").fill("8000");
  await page.getByLabel("Estimasi Hari *").fill("2");
  await page.getByRole("button", { name: "Simpan Layanan" }).click();
  await expect(
    page.getByRole("heading", { name: "Cuci Kering Setrika UI" }),
  ).toBeVisible();

  // Create customer inline & submit a new laundry order on /cucian-baru
  await page.goto("/cucian-baru");
  const newTab = page.getByRole("tab", { name: "+ Pelanggan Baru" });
  await newTab.click();
  await page.getByLabel("Nama Lengkap *").fill("Sari Wulandari");
  await page
    .getByLabel("Nomor HP (Verifikasi Lacak) *")
    .fill("0812-3456-7890");
  await page.getByRole("button", { name: "Simpan & Pilih Pelanggan" }).click();

  await expect(page.getByText("Sari Wulandari").first()).toBeVisible();
  await page
    .getByRole("button", { name: "Simpan & Terbitkan Invoice" })
    .click();

  const successDialog = page.getByRole("dialog", {
    name: "Cucian berhasil dicatat",
  });
  await expect(successDialog).toBeVisible();
  const orderCodeText = await successDialog
    .locator("strong")
    .first()
    .innerText();
  expect(orderCodeText).toMatch(/^LDY-/);

  // Navigate to invoice detail page and advance status + mark paid
  await successDialog.getByRole("link", { name: "Lihat Invoice" }).click();
  await expect(page).toHaveURL(/\/pesanan\//);
  await page.getByRole("button", { name: /Lanjut ke Dicuci/ }).click();
  await expect(page.getByRole("status")).toContainText("Dicuci");

  await page.getByRole("button", { name: /Tandai Lunas/ }).click();
  await expect(page.getByRole("status")).toContainText("ditandai Lunas");

  // Verify dashboard shows updated order & multi-line service earnings chart
  await page.goto("/dashboard");
  await expect(page.getByText(orderCodeText).first()).toBeVisible();
  const earningsSection = page.getByRole("region", {
    name: "Grafik pendapatan per layanan",
  });
  await expect(
    earningsSection.getByRole("heading", { name: "Pendapatan per Layanan" }),
  ).toBeVisible();
  await expect(
    earningsSection.locator('[data-service-line="Cuci Kering Setrika UI"]'),
  ).toBeVisible();

  // Switch chart timeframe to 14 Hari and toggle legend visibility
  await earningsSection.getByRole("button", { name: "14 Hari" }).click();
  await expect(
    earningsSection.getByRole("button", { name: "14 Hari" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(earningsSection).toContainText("14 hari terakhir");

  const legendGroup = earningsSection.getByRole("group", {
    name: "Filter garis layanan",
  });
  const serviceLegendBtn = legendGroup.getByRole("button", {
    name: /Cuci Kering Setrika UI/,
  });
  await serviceLegendBtn.click();
  await expect(serviceLegendBtn).toHaveAttribute("aria-pressed", "false");
  await legendGroup
    .getByRole("button", { name: "Tampilkan Semua", exact: true })
    .click();
  await expect(serviceLegendBtn).toHaveAttribute("aria-pressed", "true");

  // Ensure dashboard chart & layout do not overflow on narrow mobile screen
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.setViewportSize({ width: 1280, height: 720 });

  // Visit /pelanggan and /laporan
  await page.goto("/pelanggan");
  await expect(
    page.getByRole("heading", { name: "Data Pelanggan" }),
  ).toBeVisible();
  await expect(page.getByText("Sari Wulandari").first()).toBeVisible();

  await page.goto("/laporan");
  await expect(
    page.getByRole("heading", { name: "Riwayat & Laporan Sederhana" }),
  ).toBeVisible();

  // Verify public customer tracking (/lacak) in a clean anonymous browser context on narrow mobile viewport
  const anonContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
  });
  try {
    const anonPage = await anonContext.newPage();
    await anonPage.goto("/lacak");
    await anonPage
      .getByLabel("Kode Pesanan atau Nomor Invoice")
      .fill(orderCodeText);
    await anonPage.getByLabel("Nomor HP Terdaftar").fill("0812-3456-7890");
    await anonPage.getByRole("button", { name: "Cek Status" }).click();

    await expect(anonPage.getByText(orderCodeText).first()).toBeVisible();
    await expect(anonPage.getByText("Dicuci").first()).toBeVisible();
    await expect(
      anonPage.getByText("Ruang Cuci Melati UI").first(),
    ).toBeVisible();
    await expect(anonPage.getByText("Lunas").first()).toBeVisible();

    // Ensure no horizontal overflow on narrow mobile screen
    expect(
      await anonPage.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);

    // Also verify Landing Page (/) reflects real PostgreSQL service & live /api/tracking lookup
    await anonPage.goto("/");
    await expect(
      anonPage.getByText("Cuci Kering Setrika UI").first(),
    ).toBeVisible();
    await anonPage.getByLabel("Kode Pesanan", { exact: true }).fill(orderCodeText);
    await anonPage
      .getByLabel("Nomor HP Terdaftar", { exact: true })
      .fill("0812-3456-7890");
    await anonPage.getByRole("button", { name: "Cek Status Cucian" }).click();
    await expect(anonPage.getByText(orderCodeText).first()).toBeVisible();
  } finally {
    await anonContext.close();
  }

  expect(pageErrors).toEqual([]);
});
