import { expect, test } from "@playwright/test";

test.describe("tututool page", () => {
	test("mounts the embedded workspace under the top bar", async ({ page }) => {
		await page.goto("/tools/tututool/", { waitUntil: "domcontentloaded" });
		await page.waitForFunction(() =>
			getComputedStyle(document.documentElement)
				.getPropertyValue("--mc-primary")
				.trim(),
		);

		await expect(page.locator("#navbar")).toBeVisible();
		await expect(page.locator("#tututool-root .tt-page")).toBeVisible();
		await expect(page.locator("#tututool-root")).toHaveAttribute(
			"data-asset-base",
			/\/assets\/tututool\/$/,
		);
		await expect(
			page.locator("#tututool-root header.chrome .left > .brand .mark"),
		).toBeVisible();
		await expect(
			page.locator("#tututool-root header.chrome .left > .brand .name"),
		).toHaveText("图图兔");
	});
});
