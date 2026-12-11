import { expect, test } from "@playwright/test";

test.describe("Dark mode", () => {
  test("toggles dark mode, persists across reload and navigation, and switches back cleanly", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));

    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");

    // Starts in light mode
    await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);
    const lightBg = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor,
    );
    expect(lightBg).toBe("rgb(250, 249, 245)");

    // Toggle dark mode from landing header
    const toggle = page.getByRole("button", { name: "Aktifkan mode gelap" });
    await expect(toggle).toBeVisible();
    await toggle.click();

    await expect(page.locator("html")).toHaveClass(/\bdark\b/);
    const darkBg = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor,
    );
    expect(darkBg).toBe("rgb(14, 23, 34)");
    expect(
      await page.evaluate(() => localStorage.getItem("ruang-cuci-theme")),
    ).toBe("dark");

    // Persists across full reload with no flash back to light
    await page.reload();
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);
    await expect(
      page.getByRole("button", { name: "Aktifkan mode terang" }),
    ).toBeVisible();

    // Persists across navigation to /lacak and /login
    await page.goto("/lacak");
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);
    await expect(
      page.getByRole("button", { name: "Aktifkan mode terang" }),
    ).toBeVisible();

    await page.goto("/login");
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);

    // Switch back to light mode from /login and verify persistence
    await page.getByRole("button", { name: "Aktifkan mode terang" }).click();
    await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);
    expect(
      await page.evaluate(() => localStorage.getItem("ruang-cuci-theme")),
    ).toBe("light");

    await page.reload();
    await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);
    expect(pageErrors).toEqual([]);
  });

  test("respects system prefers-color-scheme: dark and works cleanly on mobile viewports", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      colorScheme: "dark",
      viewport: { width: 390, height: 844 },
    });
    const page = await context.newPage();
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));

    try {
      await page.goto("/");
      await expect(page.locator("html")).toHaveClass(/\bdark\b/);

      // Open mobile drawer and toggle to light mode
      await page.getByRole("button", { name: "Buka menu navigasi" }).click();
      const drawerToggle = page
        .locator("#landing-mobile-menu")
        .getByRole("button", { name: "Aktifkan mode terang" });
      await expect(drawerToggle).toBeVisible();
      await drawerToggle.click();

      await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);

      // Verify no horizontal overflow on narrow screen
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true);
      expect(pageErrors).toEqual([]);
    } finally {
      await context.close();
    }
  });
});
