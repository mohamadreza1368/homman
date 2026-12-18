import { expect, test } from "@playwright/test";

test.describe("HOOMAAN responsive workspace & disease atlas", () => {
  test("enters guest session, opens Disease Atlas, and handles mobile drawer vs desktop split", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/");

    // Enter as guest if on login/profile screen
    const guestBtn = page.getByRole("button", { name: /مهمان|Guest/i });
    if (await guestBtn.isVisible({ timeout: 8_000 }).catch(() => false)) {
      await guestBtn.click();
    }

    if (isMobile) {
      // On mobile (<1024px), sidebars start collapsed so 3D viewport is full-screen
      const openTreeBtn = page.getByTitle(/نمایش پنل آناتومی|Show the anatomy panel/i);
      await expect(openTreeBtn).toBeVisible();
      await openTreeBtn.click();
    }

    // Switch to Diseases tab
    await page.getByRole("button", { name: /بیماری‌ها|Diseases/i }).first().click();
    const searchBox = page.getByRole("searchbox");
    await expect(searchBox).toBeVisible();
    await searchBox.fill("آمبولی");
    await expect(page.getByText(/آمبولی ریه|Pulmonary Embolism/i)).toBeVisible();
  });
});
