# Plan: Product Designer Update v2 (Marriage Counsellor review)

Source: *Product Design Update — Family Development Department Portal: Marriage Process, Design Changes
from Marriage Counsellor Review* (file “Family_Development_Portal_Product_Designer_Update_v2”, “the update”). The update changes the
existing PRD v1.1 prototype; it does not replace it. Work follows the update’s own priority order (§8),
one phase at a time, each verified before the next starts.

Section numbers in brackets refer to the update.

## Progress

| Phase | Status |
|---|---|
| Plan reviewed against the update | Done (86 items checked; gaps fixed) |
| Date rules (`src/lib/milestones.ts`) | Done, tested |
| 1. Candidate journey resequence | Done, tested (`e2e/journey-v2.spec.ts`) |
| 2. Counsellor operations | Done, tested (`e2e/counsellor-v2.spec.ts`) |
| 3. Post-introduction milestones | Done, tested (`e2e/post-introduction-v2.spec.ts`; calendar rules in `src/lib/church-calendar.ts`) |
| 4. Date-driven stages | Done, tested (`e2e/date-driven-v2.spec.ts`) |
| 5. Other departmental services | Done, tested (`e2e/services-v2.spec.ts`; content in `src/lib/services.ts`) |
| 6. Verification and hand-off | Done: independent check against the update (6 gaps found and fixed), README rewritten with the open questions and conflicts |

---

## The new journey at a glance

The tracker is grouped into three phases so 13–14 steps stay readable (§3 “Candidate home”, §9).

| # | Phase | Step (brother) | Step (sister) | Update ref |
|---|---|---|---|---|
| 1 | Getting approved | Pastor referral | Pastor referral | §2.1 1–2 |
| 2 | | Initial counsellor meeting | Initial counsellor meeting | §2.1 3 |
| 3 | | Counsellor’s decision | Counsellor’s decision | §2.1 4 |
| 4 | Your proposal | Full registration form | Full registration form | §2.1 5 |
| 5 | | Parental consent letter | Parental consent letter | §2.1 6 |
| 6 | | Share your intention | — | §2.1 7 |
| 7 | | Sister’s response | Respond to the proposal | §2.1 8 |
| 8 | | Couple appointment | Couple appointment | §2.1 9 |
| 9 | | Nuclear introduction and letter | Nuclear introduction | §2.1 10 |
| 10 | Preparing for the wedding | Wedding date (church calendar) | Wedding date | §2.1 11 |
| 11 | | Marriage counselling programme | Marriage counselling programme | §2.1 12 |
| 12 | | Form C (six weeks before) | Form C | §2.1 13 |
| 13 | | Attire approval (three weeks before) | Attire approval | §2.1 14 |
| 14 | | Announcements (three Sundays) | Announcements | §2.1 15 |

Candidate-facing statuses include every one the update suggests (§3): Awaiting Pastor, Counsellor
Appointment Required, Awaiting Counsellor Decision, Form Available, Consent Under Review, Returned for
Correction, Awaiting Sister’s Response, Appointment Required.

---

## Phase 1 — Candidate journey resequence (Priority 1)

Goal: Pastor referral, initial counsellor meeting and approval happen **before** the full form (§2, §8 P1).

1. **New stage model** with the three phases above, used by the candidate tracker, the counsellor’s
   case view and the counsellor’s candidate list. The tracker is **persistent** on every candidate page
   and shows: completed steps, the current step, locked steps (each saying what unlocks it), who a step
   is waiting on (Pastor or counsellor), document outcomes, and the next action (§3 “Candidate home”, §9).
2. **Short sign-up replaces the long registration.** It collects only what is needed to start: journey
   (brother or sister), name, email, phone, Area/Zone/church, Pastor from the directory with the Zonal
   Pastor fallback, password, privacy acceptance, then the email code (§2.1 1, §3 “Pastor selection”).
3. **Pastor referral step.** Shows referral status (“Awaiting Pastor”) and instructions for arranging
   the initial counsellor meeting (§3 “Pastor selection and referral”). The Pastor’s private link keeps
   its questionnaire, but its outcome is recorded as a **referral to the Marriage Counsellor** (§2.1 2).
4. **Initial counsellor meeting** booking/request before the form: names the responsible Area/Zone
   counsellor; states Requested, Scheduled, Completed and Reschedule (§3 “Initial counsellor appointment”).
5. **Awaiting Counsellor Decision** state, plus candidate-side outcomes for *Further Discussion Required* (another
   meeting needed) and *Not Approved to Proceed* (journey stops, contact the counsellor) (§3, §7 Q3).
6. **Full registration form**, locked until approval. On approval the candidate sees a clear
   notification and the tracker updates (§3 “Full registration form”). The form holds the remaining PRD
   fields: date of birth, address, occupation, photo ID, declaration.
7. **Personas reworked** to cover the new states (awaiting Pastor, meeting booked, awaiting decision,
   form available, consent returned, share intention, respond, and later-stage couples).
8. Landing page “how it works” and registration copy updated to the new order.

Done when: a new candidate cannot reach the full form without a recorded approval, and every §3
candidate status appears somewhere in the personas.

## Phase 2 — Counsellor operations (Priority 2)

1. **Screening queue and initial assessment view**: preliminary-question notes and the decision control
   *Approve to Proceed / Further Discussion Required / Not Approved to Proceed*. A note to the candidate
   is optional; the labels and their consequences are marked “to be confirmed” (§3 “Counsellor initial
   assessment”, §4).
2. **Document review queue** for parental consent letters and the brother’s nuclear-introduction letter;
   preview, approve, or return with a **required** comment; returned items become candidate tasks;
   previous versions kept in history (§3 “Consent letter”, §4).
3. **Appointments split into three kinds**: initial screening, couple follow-up, counselling sessions (§4).
4. **One workspace**: the screening queue, document review queue and milestone queue all sit on the
   counsellor overview, so pending decisions and time-sensitive milestones are in one place (§9).
   **Milestone queue**: upcoming Form C, attire submissions, announcement
   commencement, Worship reminders; overdue and incomplete tasks highlighted (§4).
5. **Send Form C and other approved information**, recording send status and date (§4).
6. Area/Zone routing and Central Marriage Counsellor oversight/rerouting stay as built (§4).

## Phase 3 — Post-introduction milestones (Priority 3)

1. **Intention and response** as separate milestones; a sister’s decline closes only that case, stops its
   tasks and reminders, keeps history; a later proposal uses her existing profile with a new case
   (§3 “Intention and response”; already built, re-checked against the new stage model).
2. **Couple appointment booking** after a positive response, distinct from screening. Both candidates
   must book: the view shows each candidate’s own booking status and attendance, and the combined case
   status (§2.1 9, §3).
3. **Nuclear introduction milestone and the brother’s letter** to the Marriage Counsellor: Submitted,
   Under Review, Approved, Returned for Correction (§2.1 10, §3).
4. **Church-calendar date selection**: only church-approved available dates can be chosen; conflicting
   dates cannot be confirmed; Proposed, Pending Confirmation, Confirmed (§2.1 11, §3).
5. **Counselling programme outline**: topics only, no session content (§2.1 12, §3).

## Phase 4 — Date-driven stages (Priority 4)

1. **Milestone calculator** (one tested function, already built: `src/lib/milestones.ts`) anchored on
   the confirmed wedding date (§5). The 42- and 21-day values are defaults to be confirmed:
   - Form C: 6 weeks (42 days) before.
   - Attire: about 3 weeks (21 days) before.
   - Announcement Sundays: the three Sundays immediately before the wedding; the third is the Sunday
     immediately before the wedding day.
   - Formalities notice: the 4th Sunday strictly before the wedding, i.e. the Sunday before the first
     announcement Sunday (counsellor, Pastor and couple).
   - Worship reminder: the Friday and the Saturday before the first announcement Sunday (counsellor).
2. **Date prompt at the start of counselling** sessions; the confirmed date becomes the anchor (§5).
3. **Form C milestone**: candidate sees when it is due and when it was sent; counsellor gets the prompt
   and a Send Form C action (§3, §5).
4. **Attire**: three separate items (bride’s gown, groom’s suit, chief bridesmaid’s outfit), video
   upload, states Pending Submission, Submitted, Under Review, Approved, Correction Required; reviewer
   approves or requests correction (§2.1 14, §3).
5. **Announcements**, driven by the calendar alone (§5): shows the trigger, the start date (first
   announcement Sunday), the end date (third Sunday), the three-week duration, all three Sundays and the
   wedding date, the formalities notice, the Worship reminders, who is notified and the status (§2.1 15,
   §3 “Announcement management”). Attire that is not approved in time is flagged overdue to the
   counsellor; it does **not** move or block the announcement dates.

## Phase 5 — Other departmental services (Priority 5)

Navigation and placeholder pages **only**, stating what the discussion established and that details are
being confirmed; no invented workflows (§6, §8 P5):

- **Bereavement / burial support**: known items only (form, payment, payment receipt upload, death
  certificate, burial permit); approval, payment verification and follow-up marked as to be confirmed.
  The existing PRD v1.1 bereavement support request stays as it is, with nothing new added to it.
- **Ladies’ Conference** and **Men’s Conference**.
- **Views programme**.
- **Food bank and welfare services**.
- **Outreach / outcome-care visitors and Help Desk**: known items only (capturing activity figures and
  contacts, possibly through forms or links for Area officers).

## Phase 6 — Verification and hand-off

Update and extend the Playwright tests: the new form gate, screening decision, document return
comment, church-calendar conflicts, and milestone dates for a Saturday wedding, a Monday wedding (final
announcement Sunday is the day before) and reminders falling on the attire deadline. Update the README
and demo switcher, and copy both tables below (open questions and conflicts) into the README so the
department can answer them.

---

## Prototype defaults for open questions (§6, §7)

The update says these need confirmation. The prototype needs *something* to show, so each default is
labelled in the UI or README as “to be confirmed”.

| Open question | Prototype default |
|---|---|
| Screening decision labels and consequences (§3) | As listed in Phase 2.1; labels and what “Further Discussion” leads to are to be confirmed |
| Note with a screening decision | Optional (the update only requires a comment when a document is returned) |
| Screening questions and what to record (§7 Q1) | Free-text notes plus the decision; no fixed question list |
| Book, request or be given the initial meeting (§7 Q2) | Candidate books an open time or requests times; counsellor confirms (existing pattern) |
| What unlocks the form; not approved (§7 Q3) | “Approve to Proceed” unlocks it; “Not Approved” stops the journey with a contact-the-counsellor message |
| Consent approved before intention? (§7 Q4) | Yes, consent must be accepted first (PRD v1.1 rule) |
| How the sister’s response is captured (§7 Q5) | Sister confirms herself; counsellor sees it (existing) |
| Couple appointment together or separately (§7 Q6) | One shared appointment that each candidate books for themselves; each one’s booking and attendance shown |
| Nuclear-introduction letter content and format (§7 Q7) | PDF, JPG or PNG upload; no template |
| Which church calendar; blackout dates (§7 Q8, §6) | A mock church calendar with booked and blackout dates |
| Programme outline (§7 Q9) | Five topic headings already in the prototype |
| Form C format (§7 Q10) | “Send Form C” records the send; delivery method shown as to be confirmed |
| Attire reviewer and criteria (§7 Q11) | The Marriage Counsellor; approve or request correction with a comment |
| Announcement start: automatic or authorised (§7 Q12) | Scheduled automatically from the confirmed date |
| Attire not approved before the first announcement Sunday | Flagged overdue to the counsellor; dates unchanged; to be confirmed |
| Attire deadline (§5 “subject to confirmation”) | 21 days before the wedding |
| Time of day, week counting, delivery channel (§5) | Reminders at 09:00 local time; weeks counted as 7-day periods; email; all to be confirmed |
| Date changes after Form C or attire (§7 Q13) | Out of scope for the prototype; listed for the department |
| Who confirms the wedding date (§6) | Couple proposes; counsellor confirms |
| Wedding on a Sunday (§6) | Sundays are not offered as wedding dates, labelled “to be confirmed” in the date picker |
| Who marks formalities complete; Worship notification (§6) | Counsellor marks them complete; Worship gets no portal notification, only the counsellor reminder |
| Worship reminder on both days or one (§6) | Sent on both the Friday and the Saturday |
| Email code and identity check (not mentioned in the update) | Email code stays at sign-up; photo ID moves into the full form |

## Points in the update that conflict or need a decision

1. **Announcement timing appears twice with different rules. Decided 12 Dec 2026: the three Sundays
   before the wedding; attire approval does not trigger or move them.** §2.1 step 15 (second paragraph) and §3
   say announcements start “the following week” after attire approval and run three weeks. §2.1 step 15
   (first paragraph), §2.2 and §5 anchor them to the three Sundays before the wedding. The prototype
   follows §5, the more specific and repeated rule. The announcement dates come from the calendar alone;
   late attire is flagged, never a block. Note that the four-Sundays notice falls about a week before
   the attire deadline, so “after attire approval” cannot be a strict precondition under §5.
2. **The Pastor’s role changes** from introducing the candidate (PRD v1.1) to referring them to the
   counsellor. The questionnaire is kept; its outcome becomes a referral.
3. **When the wedding date is chosen.** §2.1 places date selection (step 11) before counselling begins
   (step 12); §5 says the date is chosen “when they begin the marriage-counselling sessions”. The
   prototype prompts for the date as the counselling stage opens, so both readings hold.
4. **Identity verification and the email code** are not mentioned in the update; they are kept as above.
