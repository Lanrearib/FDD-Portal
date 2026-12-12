import { expect, test } from "@playwright/test";
import { announcementPlan, attireOverdue } from "../src/lib/milestones";

/* Product Design Update v2, Priority 4: stages dated from the confirmed wedding date. */

test.describe("Update v2: date rules", () => {
  test("announcements come from the calendar alone and run for three weeks", () => {
    const plan = announcementPlan("2026-11-07", "2026-10-15");
    expect(plan.start).toBe("2026-10-18");
    expect(plan.end).toBe("2026-11-01");
    expect(plan.status).toBe("Scheduled");
    expect(plan.items.find((x) => x.key === "formalities")).toMatchObject({ date: "2026-10-11", status: "Done", notify: "Counsellor, Pastor and the couple" });
    expect(plan.items.filter((x) => x.key.startsWith("worship")).map((x) => x.date)).toEqual(["2026-10-16", "2026-10-17"]);
    expect(announcementPlan("2026-11-07", "2026-10-25").status).toBe("In Progress");
    expect(announcementPlan("2026-11-07", "2026-11-02").status).toBe("Completed");
  });

  test("late attire is flagged but never changes the announcement dates", () => {
    const wedding = "2026-10-31";
    expect(attireOverdue(wedding, ["Approved", "Approved", "Pending Submission"], "2026-10-15")).toBe(true);
    expect(attireOverdue(wedding, ["Approved", "Approved", "Approved"], "2026-10-15")).toBe(false);
    expect(attireOverdue(wedding, ["Pending Submission"], "2026-10-10")).toBe(false); // due date itself is not late
    expect(announcementPlan(wedding, "2026-10-15").start).toBe("2026-10-11");
  });
});

test.describe("Update v2: wedding preparation screens", () => {
  test("the candidate sees Form C, attire and announcements, and uploads an attire video", async ({ page }) => {
    await page.goto("/portal/as/ronke?next=/portal/wedding");
    await expect(page.getByText(/sent Form C to you both/)).toBeVisible();
    const attire = page.locator("#attire");
    await expect(attire.getByText("1 of 3 approved")).toBeVisible();
    await expect(attire.getByText("Wale uploaded it on 13 Oct")).toBeVisible();
    await attire.getByRole("button", { name: "Upload video" }).click();
    await attire.getByRole("button", { name: "Send video" }).click();
    await expect(attire.getByText("Choose a video to upload.")).toBeVisible();
    await attire.locator('input[type="file"]').setInputFiles({ name: "photo.png", mimeType: "image/png", buffer: Buffer.from("x") });
    await expect(attire.getByText(/isn’t an MP4 or MOV video/)).toBeVisible();
    await attire.locator('input[type="file"]').setInputFiles({ name: "bridesmaid.mp4", mimeType: "video/mp4", buffer: Buffer.from("x") });
    await attire.getByRole("button", { name: "Send video" }).click();
    await expect(attire.getByText("Submitted", { exact: true })).toBeVisible();
    await expect(page.locator("#journey").getByText(/0 still to upload/)).toBeVisible();

    const ann = page.locator("#announcements");
    await expect(ann.getByText("3 weeks")).toBeVisible();
    await expect(ann.getByText("Announcement 3 of 3")).toBeVisible();
    await expect(ann.getByText("Wedding formalities notice")).toBeVisible();
  });

  test("before Form C is sent, the candidate sees when it is due", async ({ page }) => {
    await page.goto("/portal/as/kunle?next=/portal/wedding");
    await expect(page.locator("#form-c").getByText(/by Saturday 24 October, in 9 days/)).toBeVisible();
  });

  test("counselling prompts for a wedding date when none is confirmed", async ({ page }) => {
    await page.goto("/portal/as/tobi?next=/portal/counselling");
    await expect(page.getByText("Choose your wedding date as counselling begins")).toBeVisible();
    await page.goto("/portal/as/kunle?next=/portal/counselling");
    await expect(page.getByText("Choose your wedding date as counselling begins")).toHaveCount(0);
  });

  test("the counsellor sees overdue attire flagged in the milestone queue", async ({ page }) => {
    await page.goto("/staff");
    const q = page.locator("#milestones");
    await expect(q.getByText("Overdue by 5 days")).toBeVisible();
    await expect(q.getByText("Chidi Obi and Ada Nnaji").first()).toBeVisible();
  });

  test("the counsellor’s wedding panel lists who each notice goes to", async ({ page }) => {
    await page.goto("/staff/candidates/c15");
    await expect(page.getByText("Counsellor, Pastor and the couple")).toBeVisible();
    await expect(page.getByText("Worship reminder").first()).toBeVisible();
  });

  test("the milestone queue includes the counsellor’s Worship reminders and Form C send dates", async ({ page }) => {
    await page.goto("/staff");
    const q = page.locator("#milestones");
    await expect(q.getByText("Worship reminder (Friday)")).toBeVisible();
    await expect(q.getByText("Worship reminder (Saturday)")).toBeVisible();
  });

  test("the counsellor records Form C and other information sent, with the date", async ({ page }) => {
    await page.goto("/staff/candidates/c15");
    await expect(page.getByText("Sent Sat 26 Sept").first()).toBeVisible();
    await page.getByRole("button", { name: "Send information" }).click();
    await page.getByRole("button", { name: "Send", exact: true }).click();
    await expect(page.getByText(/Say what you’re sending/)).toBeVisible();
    await page.getByLabel("What are you sending?").fill("Wedding-day order of service");
    await page.getByRole("button", { name: "Send", exact: true }).click();
    await expect(page.getByText("Sent today: Wedding-day order of service")).toBeVisible();
  });

  test("the counsellor changes a confirmed wedding date and every milestone moves, keeping work already done", async ({ page }) => {
    await page.goto("/staff/candidates/c15");
    await page.getByRole("button", { name: "Change wedding date" }).click();
    const dialog = page.getByRole("dialog");
    const date = dialog.getByLabel("New wedding date");
    await date.fill("2027-01-09");
    await expect(dialog.getByText(/another wedding is confirmed/)).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Change date and tell the couple" })).toBeDisabled();
    await date.fill("2027-01-16");
    const formC = dialog.getByRole("row", { name: /Form C/ });
    await expect(formC).toContainText("Sat 26 Sept");
    await expect(formC).toContainText("Sat 5 Dec");
    await dialog.getByRole("button", { name: "Change date and tell the couple" }).click();
    await expect(dialog.getByText(/Say why the date is changing/)).toBeVisible();
    await dialog.getByLabel("Why is it changing?").fill("The couple asked for a later date.");
    await dialog.getByRole("button", { name: "Change date and tell the couple" }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByText(/Changed from Sat, 7 Nov 2026/)).toBeVisible();
    await expect(page.getByText("Saturday, 16 January 2027")).toBeVisible();
    // Work already done stays done.
    await expect(page.getByText("Sent Sat 26 Sept").first()).toBeVisible();
    await expect(page.getByText("Approved", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("Attire is overdue")).toHaveCount(0);
  });

  test("a changed wedding date shows on the couple’s own pages, and stays after a reload", async ({ page }) => {
    await page.goto("/staff/candidates/c15");
    await page.getByRole("button", { name: "Change wedding date" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel("New wedding date").fill("2027-01-16");
    await dialog.getByLabel("Why is it changing?").fill("The couple asked for a later date.");
    await dialog.getByRole("button", { name: "Change date and tell the couple" }).click();
    await expect(dialog).toBeHidden();

    // The counsellor's case keeps it after a reload.
    await page.reload();
    await expect(page.getByText("Saturday, 16 January 2027")).toBeVisible();

    // Ronke sees the new date and the dates worked out from it.
    await page.goto("/portal/as/ronke?next=/portal/wedding");
    await expect(page.getByText(/16 January 2027/).first()).toBeVisible();
    const announcements = page.locator("#announcements");
    await expect(announcements.getByText("Sun 27 Dec").first()).toBeVisible();
    await expect(announcements.getByText("Sun 10 Jan").first()).toBeVisible();
    // Work already done stays done.
    await expect(page.getByText(/Sat 26 Sept/).first()).toBeVisible();

    await page.goto("/portal");
    await expect(page.getByText("Your wedding date has changed")).toBeVisible();
    await expect(page.getByText(/Due Sat 26 Dec/).first()).toBeVisible();
  });
});
