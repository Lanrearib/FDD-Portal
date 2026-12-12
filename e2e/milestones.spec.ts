import { expect, test } from "@playwright/test";
import { addDays, sundayBefore, weekday, weddingMilestones } from "../src/lib/milestones";

/* Pure date rules from Update v2 §5; no browser needed. */

test.describe("Wedding milestone dates", () => {
  test("Saturday wedding", () => {
    // Saturday 23 January 2027
    const m = weddingMilestones("2027-01-23");
    expect(m.formC).toBe("2026-12-12"); // six weeks before
    expect(m.attire).toBe("2027-01-02"); // three weeks before
    expect(m.announcementSundays).toEqual(["2027-01-03", "2027-01-10", "2027-01-17"]);
    expect(m.formalitiesNotice).toBe("2026-12-27"); // four Sundays before
    expect(m.worshipReminders).toEqual(["2027-01-01", "2027-01-02"]); // Fri and Sat before first Sunday
  });

  test("the final announcement is the Sunday immediately before the wedding", () => {
    for (const wedding of ["2027-01-21", "2027-01-23", "2027-01-25", "2027-02-01"]) {
      const m = weddingMilestones(wedding);
      const [first, second, final] = m.announcementSundays;
      expect([first, second, final].map(weekday)).toEqual([0, 0, 0]);
      expect(final < wedding && addDays(final, 7) >= wedding).toBe(true);
      expect(addDays(first, 7)).toBe(second);
      expect(addDays(second, 7)).toBe(final);
      expect(weekday(m.formalitiesNotice)).toBe(0);
      expect(addDays(m.formalitiesNotice, 7)).toBe(first);
      expect(m.worshipReminders.map(weekday)).toEqual([5, 6]);
    }
  });

  test("Monday wedding: the final announcement is the day before", () => {
    // Monday 25 January 2027
    const m = weddingMilestones("2027-01-25");
    expect(m.announcementSundays[2]).toBe("2027-01-24");
    expect(m.formalitiesNotice).toBe("2027-01-03");
  });

  test("reminders can fall on the attire deadline (Saturday wedding)", () => {
    const m = weddingMilestones("2027-01-23");
    expect(m.worshipReminders[1]).toBe(m.attire);
  });

  test("a Sunday is never its own 'Sunday before'", () => {
    expect(sundayBefore("2027-01-24")).toBe("2027-01-17");
  });
});
