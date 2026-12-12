import { expect, test } from "@playwright/test";
import { calendarDay, canConfirm, firstAvailable } from "../src/lib/church-calendar";

/* Product Design Update v2, Priority 3: milestones after the proposal is accepted. */

test.describe("Update v2: church calendar rules", () => {
  test("only church-approved, free dates can be chosen or confirmed", () => {
    expect(calendarDay("2027-01-23").status).toBe("available"); // a free Saturday
    expect(calendarDay("2027-01-09").status).toBe("booked"); // another wedding
    expect(calendarDay("2027-01-02").status).toBe("blackout"); // church event
    expect(calendarDay("2027-01-24").status).toBe("sunday"); // to be confirmed, not offered
    expect(calendarDay("2027-01-20").status).toBe("not_offered"); // ordinary Wednesday
    expect(calendarDay("2027-03-29").status).toBe("available"); // Easter Monday, approved
    expect(calendarDay("2026-11-07").status).toBe("too_soon"); // under ten weeks away
    expect(canConfirm("2027-01-23")).toBe(true);
    expect(canConfirm("2027-01-09")).toBe(false);
    expect(canConfirm("2027-01-23", ["2027-01-23"])).toBe(false); // taken since it was proposed
    expect(firstAvailable()).toBe("2026-12-26");
  });
});

test.describe("Update v2: after the proposal is accepted", () => {
  test("each candidate books their own place at the couple appointment", async ({ page }) => {
    await page.goto("/portal/as/yemi?next=/portal/appointment");
    await expect(page.getByText("Dayo has booked", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Book my place at this time" }).click();
    await expect(page.getByText("You’ve booked")).toBeVisible();
    await expect(page.getByText("Dayo has booked", { exact: true })).toBeVisible();
    await expect(page.locator("#journey").getByText(/you and Dayo have both booked/)).toBeVisible();
  });

  test("suggesting a different couple time waits for the partner", async ({ page }) => {
    await page.goto("/portal/as/yemi?next=/portal/appointment");
    await page.getByRole("button", { name: /10:00/ }).click();
    await page.getByRole("button", { name: "Book this time" }).click();
    await expect(page.getByText("Waiting for Dayo to book")).toBeVisible();
    await expect(page.locator("#journey").getByText("Awaiting Partner Booking")).toBeVisible();
  });

  test("the brother sends his nuclear-introduction letter", async ({ page }) => {
    await page.goto("/portal/as/seyi?next=/portal/wedding");
    await page.getByRole("button", { name: "Send letter" }).click();
    await expect(page.getByText("Choose your letter to upload.")).toBeVisible();
    await page.locator('input[type="file"]').setInputFiles({ name: "letter.pdf", mimeType: "application/pdf", buffer: Buffer.from("x") });
    await page.getByRole("button", { name: "Send letter" }).click();
    await expect(page.locator("#journey").getByText("Letter Submitted")).toBeVisible();
  });

  test("taken dates can’t be picked and a free one is proposed to the partner", async ({ page }) => {
    await page.goto("/portal/as/tobi?next=/portal/wedding");
    await expect(page.getByRole("button", { name: /Saturday 9 January, another wedding/ })).toBeDisabled();
    await expect(page.getByRole("button", { name: /Saturday 2 January, new year thanksgiving/ })).toBeDisabled();
    await page.getByRole("button", { name: "Saturday 23 January, available" }).click();
    await expect(page.getByText(/^Saturday,? 23 January 2027$/)).toBeVisible();
    await page.getByRole("button", { name: "Propose this date to Funmi" }).click();
    await expect(page.getByText("Proposed").first()).toBeVisible();
    await expect(page.locator("#journey").getByText(/waiting for Funmi to agree/)).toBeVisible();
  });

  test("the date moves through Pending Confirmation to Confirmed", async ({ page }) => {
    await page.goto("/portal/as/tobi?next=/portal/wedding?preview=pending");
    await expect(page.getByText(/both agreed/)).toBeVisible();
    await page.goto("/portal/wedding?preview=confirmed");
    await expect(page.getByText(/Confirmed on the church calendar/)).toBeVisible();
  });

  test("the counsellor confirms the date after checking the church calendar", async ({ page }) => {
    await page.goto("/staff/candidates/c17");
    await expect(page.getByText("No other wedding on this date")).toBeVisible();
    await page.getByRole("button", { name: "Confirm date" }).click();
    await expect(page.getByRole("heading", { name: "Wedding date confirmed" })).toBeVisible();
  });

  test("the counselling programme is an outline of topics", async ({ page }) => {
    await page.goto("/portal/as/tobi?next=/portal/counselling");
    await expect(page.getByRole("heading", { name: "Counselling programme" })).toBeVisible();
    await expect(page.getByText(/stays between you and your counsellor/)).toBeVisible();
    await expect(page.getByRole("heading", { name: "Finances and stewardship" })).toBeVisible();
  });
});
