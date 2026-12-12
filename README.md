# Family Development Department Portal

A front-end prototype of the church’s Family Development portal. It was built from the PRD (v1.1) and
then reworked to follow the **Product Design Update v2** (the Marriage Counsellor review): the Pastor
refers the candidate, the counsellor meets and approves them before the full form opens, and the later
wedding stages are dated from the confirmed wedding date.

**This is front end only.** There is no server, database or real authentication. Screens run on typed
mock data, so a backend can replace it. The prototype’s “today” is Thursday 15 October 2026.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. Use the **Screens button** (bottom corner) to jump to any screen or role.

| What | How |
|---|---|
| Any verification code | `246810` |
| Sign in | Any email and password |
| Pastor link | `/assess/demo`, plus `submitted`, `expired` and `replaced` |
| Preview other outcomes | `/portal/decision?preview=approved`, `further` or `not_approved`; `/portal/wedding?preview=proposed`, `pending` or `confirmed` |

### Candidates, one per stage

Open `/portal/as/<name>` to see the portal as that candidate.

| Name | Where they are |
|---|---|
| `new` (Femi) | Waiting for his Pastor’s referral |
| `funke` | Referred; books her initial counsellor meeting |
| `chiamaka` | Met the counsellor; waiting for the decision |
| `adaeze` | Approved; the full registration form has just opened |
| `tunde` | Parental consent letter returned for correction |
| `daniel` | Shares his intention with the sister |
| `zainab` | Responds to a proposal |
| `yemi` | Books her place at the couple appointment |
| `seyi` | Sends his nuclear-introduction letter |
| `tobi` | Chooses the wedding date from the church calendar |
| `kunle` | In counselling; Form C due soon |
| `ronke` | Attire videos due; announcements start on Sunday |

## The journey (Update v2)

| Phase | Steps |
|---|---|
| Getting approved | Pastor referral → initial counsellor meeting → counsellor’s decision |
| Your proposal | Full registration form (with photo ID) → parental consent letter → brother shares his intention → sister’s response → couple appointment → nuclear introduction and the brother’s letter |
| Preparing for the wedding | Wedding date (church calendar) → marriage counselling → Form C → attire approval → announcements |

The journey is defined once in `src/lib/journey.ts` and used by both the candidate and counsellor
screens. Date rules are in `src/lib/milestones.ts`, all counted from the confirmed wedding date:

- **Form C:** 6 weeks (42 days) before.
- **Attire videos:** 3 weeks (21 days) before.
- **Announcements:** the three Sundays before the wedding; the last is the Sunday just before it.
- **Formalities notice:** the Sunday before the first announcement, to the counsellor, Pastor and couple.
- **Worship reminders:** the Friday and Saturday before the first announcement, to the counsellor.

Announcement dates depend on the wedding date only. Late attire is flagged, never a reason to move them.

## Roles and where to find them

| Role | Start at | Highlights |
|---|---|---|
| Candidate | `/portal` | Journey tracker in three phases, referral status, booking, full form, consent, proposal, couple appointment, Wedding page (letter, date, Form C, attire, announcements), counselling programme |
| Pastor | `/assess/demo` | Email code, questionnaire, referral to the Marriage Counsellor; no account needed |
| Zonal counsellor | `/staff` | Screening decisions, document queue, three appointment types, wedding-date confirmation, attire review, milestone queue with Send Form C |
| Central counsellor | `/central` | Unassigned cases, escalations, Zone coverage, bulk upload, Pastor directory, settings, audit log |
| Church leadership | `/leadership` | Totals only, no names |
| Anyone | `/services` | Other department services, as placeholders until their steps are agreed |

## Checks

```bash
npm run typecheck   # TypeScript
npm run lint        # ESLint
npm test            # Playwright: 109 tests against a production build on port 3100
```

The first `npm test` needs a browser: `npx playwright install chromium`. The date rules and church
calendar are tested directly (`e2e/milestones.spec.ts`, `e2e/date-driven-v2.spec.ts`,
`e2e/post-introduction-v2.spec.ts`), including a Saturday wedding, a Monday wedding and a reminder that
falls on the attire deadline.

## Project layout

```
src/app/            Routes: public site, /portal, /assess, /staff, /central, /leadership, /services
src/components/     Shared UI: shells, form kit, journey path, charts, modal, toast
src/lib/            Journey, date rules, church calendar, services, mock data, reference data, types
e2e/                Playwright tests
docs/               The Update v2 plan and its progress
```

## What the backend needs to provide

- Sessions and roles (candidate, Pastor link, counsellor, central counsellor, administrator, leadership)
  with Area/Zone scoping enforced on the server, not just in the interface.
- Workflow events from which journey stages are derived. The prototype’s actions only update the page
  you are on.
- The church calendar: approved wedding days, confirmed weddings and church events, with a check at the
  moment a date is confirmed so two couples can’t take the same day.
- Scheduled jobs for the dated milestones (Form C, attire, formalities notice, Worship reminders,
  announcements).
- Email, and optionally SMS, for codes, links, reminders and templates; document and video storage; the
  audit log.

## Decided

The product owner answered these on 12 December 2026. The prototype already worked this way unless noted.

| Question | Decision |
|---|---|
| Screening decisions | Three: Approve to Proceed opens the full form; Further Discussion Required keeps the case open for another meeting; Not Approved to Proceed stops the journey and tells the candidate to contact the counsellor |
| Note with a screening decision | Optional. A comment is only required when a document is returned |
| How the initial meeting is arranged | The candidate books an open time or sends preferred times for the counsellor to confirm |
| Consent before the brother shares his intention | The letter must be accepted first |
| How the sister’s response is recorded | She records it herself; the counsellor sees it |
| Couple appointment | One shared appointment; each partner books their own place |
| Who confirms the wedding date | One partner proposes, the other agrees, the counsellor confirms against the church calendar |
| How far ahead a wedding date must be | At least 10 weeks |
| Weddings on a Sunday | Not offered |
| Who reviews attire | The Marriage Counsellor; approve, or request a correction with a comment |
| Attire deadline | 21 days before the wedding |
| Attire not approved by the deadline | Flagged overdue to the counsellor and couple; announcement dates don’t change |
| Announcements | Automatic: the three Sundays immediately before the wedding (see conflict 1 below) |
| Form C | The counsellor hands it over and records the send date in the portal |
| Reminder channel | Email, also shown in the portal |
| Formalities notice and Worship reminders | Notices only; nobody marks them complete |
| Worship reminder | Sent on both the Friday and the Saturday before the first announcement Sunday |
| The wedding date changes after Form C or attire | The counsellor changes it on the wedding panel. The new date must pass the church-calendar checks; every milestone moves on both the counsellor’s and the couple’s screens, the couple gets a message, and Form C sent and attire approved stay done. In the demo, try it with Wale (`/staff/candidates/c15`), then open Ronke’s portal (`/portal/as/ronke`); closing the browser resets it |

## Still open for the department

| Open question | What the prototype does now |
|---|---|
| What the counsellor asks and records at screening | Free-text note plus the decision; no fixed question list |
| Nuclear-introduction letter content and format | PDF, JPG or PNG upload; no template |
| Which church calendar is authoritative, who maintains it, blackout dates | A mock calendar with other weddings and church events crossed out |
| Counselling programme outline | Five placeholder topic headings |
| Attire approval criteria | None shown; the counsellor uses judgement |
| “Other approved information” sent with Form C | A Send information action that records what and when |
| Does the Worship Department get its own notification? | No; only the counsellor is reminded |
| Reminder time of day | Not modelled |
| Bereavement approval, payment checks and follow-up; conferences; Views; food bank and welfare; outreach figures | Placeholder pages only |
| Email code and identity check (not mentioned in the update) | Email code stays at sign-up; the photo ID moves into the full form |

## For the department: points in the update that conflict

1. **Announcement timing was described two ways. Decided: the three Sundays.** One passage said
   announcements start the week after attire approval; others tie them to the three Sundays before the
   wedding. The product owner chose the three Sundays (12 Dec 2026). Announcements always fall on the
   three Sundays immediately before the wedding, the last being the Sunday just before it. Attire
   approval doesn’t start or delay them; late attire is flagged to the counsellor instead.
2. **The Pastor’s role changed** from introducing the candidate (PRD v1.1) to referring them to the
   counsellor. The Pastor’s questionnaire is kept; its result is now a referral.
3. **When the wedding date is chosen.** The journey puts date selection before counselling; the date
   rules say it is chosen as counselling begins. The prototype asks for it as counselling opens, which
   fits both.
4. **Identity check and email code** aren’t mentioned in the update, so both are kept as above.
