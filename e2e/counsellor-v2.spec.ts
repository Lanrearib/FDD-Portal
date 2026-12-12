import { expect, test } from "@playwright/test";

/* Product Design Update v2, Priority 2: counsellor operations. */

test.describe("Update v2: counsellor operations", () => {
  test("screening needs a decision, the note is optional, and approval opens the full form", async ({ page }) => {
    await page.goto("/staff/candidates/c1");
    await page.getByRole("button", { name: "Record decision" }).click();
    await expect(page.getByText("Choose a decision.")).toBeVisible();
    await page.getByRole("radio", { name: /Approve to Proceed/ }).click();
    await page.getByRole("button", { name: "Record decision" }).click();
    await expect(page.getByRole("heading", { name: "Recorded: Approve to Proceed" })).toBeVisible();
    await expect(page.getByText("Form Available").first()).toBeVisible();
  });

  test("each screening outcome can be recorded", async ({ page }) => {
    for (const outcome of ["Further Discussion Required", "Not Approved to Proceed"]) {
      await page.goto("/staff/candidates/c1");
      await page.getByRole("radio", { name: new RegExp(outcome) }).click();
      await page.getByLabel("Note (optional)").fill("Talked about timing.");
      await page.getByRole("button", { name: "Record decision" }).click();
      await expect(page.getByRole("heading", { name: `Recorded: ${outcome}` })).toBeVisible();
    }
  });

  test("returning the nuclear-introduction letter needs a reason and a comment", async ({ page }) => {
    await page.goto("/staff/candidates/c14");
    await page.getByRole("button", { name: "Return for correction" }).click();
    await page.getByRole("button", { name: "Return letter" }).click();
    await expect(page.getByText(/Choose a reason/)).toBeVisible();
    await page.getByRole("radio", { name: "Something else" }).click();
    await page.getByLabel("Message to Seyi").fill("Too short");
    await page.getByRole("button", { name: "Return letter" }).click();
    await expect(page.getByText(/Add a short message/)).toBeVisible();
    await page.getByLabel("Message to Seyi").fill("Hello Seyi, please add the date of the introduction and who attended.");
    await page.getByRole("button", { name: "Return letter" }).click();
    await expect(page.getByRole("heading", { name: "Letter returned for correction" })).toBeVisible();
  });

  test("approving the letter opens wedding date selection", async ({ page }) => {
    await page.goto("/staff/candidates/c14");
    await page.getByRole("button", { name: "Approve letter" }).click();
    await expect(page.getByRole("heading", { name: "Letter approved" })).toBeVisible();
    await expect(page.getByText("Choose a Date").first()).toBeVisible();
  });

  test("the documents queue lists every document type to review", async ({ page }) => {
    await page.goto("/staff/documents");
    for (const t of ["Photo ID", "Parental consent letter, version 2", "Nuclear-introduction letter", "Attire video: bride’s gown"])
      await expect(page.getByText(t, { exact: true })).toBeVisible();
    await expect(page.getByText("Returned for Correction")).toBeVisible();
  });

  test("appointments are split into initial, couple and counselling", async ({ page }) => {
    await page.goto("/staff/appointments");
    await page.getByRole("tab", { name: /Upcoming/ }).click();
    await page.getByRole("button", { name: /^Couple appointment/ }).click();
    await expect(page.getByText("Waiting for Yemi to book")).toBeVisible();
    await expect(page.getByText("Kunle Ajayi and Bisi Martins")).toHaveCount(0);
    await page.getByRole("button", { name: /^Initial meeting/ }).click();
    await expect(page.getByText("Kemi Adewale")).toBeVisible();
  });

  test("the overview milestone queue sends Form C and lists dated milestones", async ({ page }) => {
    await page.goto("/staff");
    const q = page.locator("#milestones");
    await expect(q.getByText("Attire videos due").first()).toBeVisible();
    await expect(q.getByText("Announcement 1 of 3").first()).toBeVisible();
    await q.getByRole("button", { name: "Send Form C" }).click();
    await expect(page.getByText("Form C sent to Kunle Ajayi and Bisi Martins.")).toBeVisible();
    await expect(q.getByText("Sent today")).toBeVisible();
  });

  test("the attire panel approves a video or asks for a correction with a comment", async ({ page }) => {
    await page.goto("/staff/candidates/c15");
    await page.getByRole("button", { name: "Request correction" }).click();
    await page.getByRole("radio", { name: "Video unclear" }).click();
    await page.getByRole("button", { name: "Send correction" }).click();
    await expect(page.getByText("Correction Required")).toBeVisible();
  });

  test("the counsellor can open a letter to read it before deciding", async ({ page }) => {
    await page.goto("/staff/candidates/c14");
    await page.getByRole("button", { name: /Open/ }).first().click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText("nuclear-introduction-letter-ogunleye.pdf")).toBeVisible();
    await dialog.getByRole("button", { name: "Close" }).click();
    await expect(dialog).toBeHidden();
  });

  test("a held couple appointment shows each person’s attendance", async ({ page }) => {
    await page.goto("/staff/appointments");
    await page.getByRole("tab", { name: /Upcoming/ }).click();
    const held = page.getByRole("region", { name: "Recently held" });
    await expect(held.getByText("Seyi booked and attended")).toBeVisible();
    await expect(held.getByText("Toyin booked and attended")).toBeVisible();
    await expect(held.getByText("Held, both attended")).toBeVisible();
  });
});
