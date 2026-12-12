import { expect, test } from "@playwright/test";
import { services } from "../src/lib/services";

/* Product Design Update v2, Priority 5: other departmental services, as placeholders only. */

test.describe("Update v2: department services", () => {
  test("all six services are listed, reachable from the main navigation", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Services" }).click();
    await expect(page.getByRole("heading", { name: "Department services" })).toBeVisible();
    for (const s of services) await expect(page.getByRole("heading", { name: s.title })).toBeVisible();
  });

  test("each placeholder says what is known and what is being confirmed, with no form", async ({ page }) => {
    for (const s of services.filter((x) => !x.action)) {
      await page.goto(`/services/${s.slug}`);
      await expect(page.getByRole("heading", { name: s.title, level: 1 })).toBeVisible();
      await expect(page.getByText("Being confirmed with the department")).toBeVisible();
      await expect(page.locator("form")).toHaveCount(0);
    }
  });

  test("bereavement lists the known documents and links to the existing request form", async ({ page }) => {
    await page.goto("/services/bereavement");
    await expect(page.getByText(/death certificate and the burial permit/)).toBeVisible();
    await expect(page.getByText("How the payment is verified")).toBeVisible();
    await page.getByRole("link", { name: "Ask for bereavement support" }).click();
    await expect(page).toHaveURL(/\/bereavement$/);
  });

  test("staff see the same placeholders in their workspace", async ({ page }) => {
    await page.goto("/staff");
    await page.getByRole("link", { name: "Department services" }).first().click();
    await page.getByRole("link", { name: /Outreach visitors and Help Desk/ }).click();
    await expect(page.getByText(/forms or links for Area officers/)).toBeVisible();
    await expect(page.getByText(/don’t collect records for this service/)).toBeVisible();
  });

  test("an unknown service is a 404", async ({ page }) => {
    const res = await page.goto("/services/not-a-service");
    expect(res?.status()).toBe(404);
  });
});
