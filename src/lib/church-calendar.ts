/*
  Mock church calendar for wedding dates (Update v2 §2.1 step 11, §3 “Wedding date selection”).

  Only dates the church has approved can be chosen, and a date that clashes with another wedding or a
  church event cannot be confirmed. The rules below are prototype defaults, to be confirmed:
  - Saturdays are the usual wedding days; a few approved weekdays (public holidays) are offered too.
  - Sundays are not offered (open question §6, labelled “to be confirmed”).
  - The earliest date is ten weeks ahead, so Form C (six weeks before) and the formalities notice
    still fall in the future and counselling has time to run.
*/

import { addDays, daysBetween, MOCK_TODAY, weekday, type ISODay } from "./milestones";

export const CALENDAR_TODAY: ISODay = MOCK_TODAY;
export const MIN_LEAD_DAYS = 70;

/** Weekdays the church has approved as wedding days (public holidays). */
const approvedWeekdays: Record<ISODay, string> = {
  "2027-03-29": "Easter Monday",
  "2026-12-28": "Public holiday",
};

/** Days already taken by a confirmed wedding at the church. */
export const bookedDates: Record<ISODay, string> = {
  "2027-01-09": "Another wedding is confirmed",
  "2027-02-13": "Another wedding is confirmed",
  "2027-03-06": "Another wedding is confirmed",
};

/** Church events: no weddings. */
export const blackoutDates: Record<ISODay, string> = {
  "2027-01-02": "New Year thanksgiving service",
  "2027-03-27": "Easter vigil",
  "2027-02-20": "Ministers’ conference",
};

export type DayStatus = "available" | "booked" | "blackout" | "sunday" | "not_offered" | "too_soon";

export interface CalendarDay {
  date: ISODay;
  status: DayStatus;
  reason?: string;
}

export function calendarDay(date: ISODay, today: ISODay = CALENDAR_TODAY): CalendarDay {
  const wd = weekday(date);
  if (daysBetween(today, date) < MIN_LEAD_DAYS) return { date, status: "too_soon", reason: "Too soon to prepare" };
  if (wd === 0) return { date, status: "sunday", reason: "Sunday weddings to be confirmed" };
  if (blackoutDates[date]) return { date, status: "blackout", reason: blackoutDates[date] };
  if (bookedDates[date]) return { date, status: "booked", reason: bookedDates[date] };
  if (wd === 6) return { date, status: "available" };
  if (approvedWeekdays[date]) return { date, status: "available", reason: approvedWeekdays[date] };
  return { date, status: "not_offered" };
}

/** A date can only be confirmed if it is still available and nobody else has taken it since. */
export function canConfirm(date: ISODay, takenSince: ISODay[] = [], today: ISODay = CALENDAR_TODAY): boolean {
  return calendarDay(date, today).status === "available" && !takenSince.includes(date);
}

/** The first available date on or after a day. */
export function firstAvailable(from: ISODay = CALENDAR_TODAY): ISODay {
  let d = from;
  while (calendarDay(d).status !== "available") d = addDays(d, 1);
  return d;
}

/** Calendar days for a month grid (Monday first), with leading blanks as null. */
export function monthGrid(year: number, month: number): (CalendarDay | null)[] {
  const first = `${year}-${String(month).padStart(2, "0")}-01`;
  const lead = (weekday(first) + 6) % 7;
  const out: (CalendarDay | null)[] = Array.from({ length: lead }, () => null);
  for (let d = first; d.slice(0, 7) === first.slice(0, 7); d = addDays(d, 1)) out.push(calendarDay(d));
  return out;
}
