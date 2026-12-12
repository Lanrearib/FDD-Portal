import { expect, test } from "@playwright/test";

/*
  Product Design Update v2, Priority 1: Pastor referral, initial counsellor meeting and
  approval come before the full registration form.
*/

const journey = (page: import("@playwright/test").Page) => page.locator("#journey");

test.describe("Update v2: approval before the full form", () => {
  test("the full form is locked until the counsellor approves", async ({ page }) => {
    await page.goto("/portal/as/new?next=/portal/form");
    await expect(page.getByRole("heading", { name: "This form opens after your counsellor approves you" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Submit registration form" })).toHaveCount(0);

    await page.goto("/portal/as/chiamaka?next=/portal/form");
    await expect(page.getByRole("heading", { name: "This form opens after your counsellor approves you" })).toBeVisible();
  });

  test("the journey starts with the Pastor referral and groups steps into phases", async ({ page }) => {
    await page.goto("/portal/as/new");
    const steps = journey(page).locator("li p.text-\\[14px\\]");
    await expect(steps.first()).toContainText("Pastor referral");
    await expect(journey(page).getByText("Getting approved")).toBeVisible();
    await expect(journey(page).getByText("Your proposal")).toBeVisible();
    await expect(journey(page).getByText("Preparing for the wedding")).toBeVisible();
    await expect(journey(page).getByText("Waiting on Pastor Grace Bello")).toBeVisible();
  });

  test("a referred candidate books the initial meeting", async ({ page }) => {
    await page.goto("/portal/as/funke?next=/portal/appointment");
    await expect(page.getByRole("heading", { name: "Choose a time" })).toBeVisible();
    await page.getByRole("button", { name: /11:00/ }).first().click();
    await page.getByRole("button", { name: "Book this time" }).click();
    await expect(page.getByRole("heading", { name: "Initial counsellor meeting" })).toBeVisible();
    await expect(journey(page).getByText("Appointment Scheduled")).toBeVisible();
  });

  test("the counsellor’s decision shows each outcome", async ({ page }) => {
    await page.goto("/portal/as/chiamaka?next=/portal/decision");
    await expect(page.getByText("Awaiting Counsellor Decision").first()).toBeVisible();
    await page.goto("/portal/decision?preview=further");
    await expect(page.getByText("Further Discussion Required")).toBeVisible();
    await page.goto("/portal/decision?preview=not_approved");
    await expect(page.getByText("Not Approved to Proceed")).toBeVisible();
    await page.goto("/portal/decision?preview=approved");
    await expect(page.getByText("Approve to Proceed")).toBeVisible();
  });

  test("once approved, the form opens with a notice and submitting it unlocks the consent letter", async ({ page }) => {
    await page.goto("/portal/as/adaeze");
    await expect(page.getByText("Your full registration form is now open")).toBeVisible();
    await page.getByRole("link", { name: "Open the form" }).first().click();

    await page.getByRole("button", { name: "Submit registration form" }).click();
    await expect(page.getByText("Enter your date of birth.")).toBeVisible();

    await page.getByLabel("Date of birth").fill("1997-03-04");
    await page.getByLabel("Occupation").fill("Pharmacist");
    await page.getByLabel("Home address").fill("12 Allen Avenue, Ikeja, Lagos");
    await page.getByText("International passport", { exact: true }).click();
    await page.locator('input[type="file"]').first().setInputFiles({ name: "passport.jpg", mimeType: "image/jpeg", buffer: Buffer.from("x") });
    await page.getByLabel(/The information I’ve given is true/).check();
    await page.getByRole("button", { name: "Submit registration form" }).click();

    await expect(page.getByRole("heading", { name: "Thank you, your form is submitted" })).toBeVisible();
    const consent = journey(page).locator("li", { hasText: "Parental consent letter" });
    await expect(consent.getByText("Awaiting Candidate")).toBeVisible();
  });

  test("every candidate status asked for in the update appears", async ({ page }) => {
    const seen = new Set<string>();
    for (const id of ["new", "funke", "chiamaka", "adaeze", "tunde"]) {
      await page.goto(`/portal/as/${id}`);
      seen.add(((await journey(page).innerText()) + (await page.locator("main").innerText())).replace(/\s+/g, " "));
    }
    const all = [...seen].join(" ");
    for (const status of [
      "Awaiting Pastor",
      "Counsellor Appointment Required",
      "Awaiting Counsellor Decision",
      "Form Available",
      "Returned for Correction",
    ])
      expect(all).toContain(status);
  });

  test("a Pastor’s link now records a referral to the Marriage Counsellor", async ({ page }) => {
    await page.goto("/assess/demo");
    await expect(page.getByRole("heading", { name: "Will you refer Femi to the Marriage Counsellor?" })).toBeVisible();
  });
});
