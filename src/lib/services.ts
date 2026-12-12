/*
  Other departmental services (Product Design Update v2 §6, Priority 5).

  Placeholders only. Each entry says what the Marriage Counsellor discussion established and nothing
  more; every workflow detail is listed as still to be confirmed. Do not add steps here without
  confirmation from the department.
*/

export type ServiceSlug = "bereavement" | "ladies-conference" | "mens-conference" | "views" | "welfare" | "outreach";

export interface Service {
  slug: ServiceSlug;
  title: string;
  /** One line for cards. */
  summary: string;
  /** What the discussion established (§6), in plain words. */
  known: string[];
  /** What still needs confirming before anything is built. */
  toConfirm: string[];
  /** Where people can act today, if anywhere. */
  action?: { label: string; href: string };
  icon: "flower" | "users" | "user" | "eye" | "basket" | "map";
}

export const services: Service[] = [
  {
    slug: "bereavement",
    title: "Bereavement and burial support",
    summary: "Support for members who have lost someone, including help with burial.",
    known: [
      "A member completes a form.",
      "They make a payment and upload the payment receipt.",
      "They upload supporting documents, including the death certificate and the burial permit.",
    ],
    toConfirm: ["How a request is approved", "How the payment is verified", "What follow-up the department provides"],
    action: { label: "Ask for bereavement support", href: "/bereavement" },
    icon: "flower",
  },
  {
    slug: "ladies-conference",
    title: "Ladies’ Conference",
    summary: "A conference run by the department.",
    known: ["It may need simple features in the portal."],
    toConfirm: ["What the portal should do for it, for example registration or information"],
    icon: "users",
  },
  {
    slug: "mens-conference",
    title: "Men’s Conference",
    summary: "A conference run by the department.",
    known: ["It may need simple features in the portal."],
    toConfirm: ["What the portal should do for it, for example registration or information"],
    icon: "user",
  },
  {
    slug: "views",
    title: "Views programme",
    summary: "A programme under the department.",
    known: ["It is part of the department’s work."],
    toConfirm: ["Whether the portal needs to support it, and how"],
    icon: "eye",
  },
  {
    slug: "welfare",
    title: "Food bank and welfare",
    summary: "Food bank and welfare services from the department.",
    known: ["They are departmental services."],
    toConfirm: ["Whether they need an online workflow, and what it would be"],
    icon: "basket",
  },
  {
    slug: "outreach",
    title: "Outreach visitors and Help Desk",
    summary: "Outcome-care and outreach visits, and the department’s Help Desk.",
    known: [
      "Activity figures and contacts may be captured.",
      "This could be through forms or links for Area officers.",
    ],
    toConfirm: ["Exactly which figures and contact details to record", "What reports are needed, and for whom"],
    icon: "map",
  },
];

export const serviceBySlug = (slug: string) => services.find((s) => s.slug === slug);
