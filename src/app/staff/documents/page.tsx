import { FileCheck2, FileText, IdCard, Video } from "lucide-react";
import type { Metadata } from "next";
import { AppShell } from "@/components/app-shell";
import { Avatar, ButtonLink, Card, StatusPill, type Tone } from "@/components/ui";

export const metadata: Metadata = { title: "Documents" };

const user = { name: "Sis. Ngozi Okafor", firstName: "Ngozi", subtitle: "Counsellor, Ikeja Zone" };

/* Update v2 §4.2: one queue for every document a counsellor reviews. Returning one always needs a comment. */
type Doc = { id: string; type: string; icon: typeof FileText; who: string; meta: string; status: string; tone: Tone; href: string };

const toReview: Doc[] = [
  { id: "d1", type: "Photo ID", icon: IdCard, who: "Sade Lawal", meta: "National ID card, with the full registration form. Today, 12:40", status: "Under Review", tone: "action", href: "/staff/candidates/c13" },
  { id: "d2", type: "Parental consent letter, version 2", icon: FileCheck2, who: "Daniel Okoro", meta: "Re-uploaded 5 hours ago", status: "Consent Under Review", tone: "action", href: "/staff/candidates/c2" },
  { id: "d3", type: "Nuclear-introduction letter", icon: FileText, who: "Seyi Ogunleye", meta: "For his introduction with Toyin Bakare. Today, 08:55", status: "Under Review", tone: "action", href: "/staff/candidates/c14" },
  { id: "d4", type: "Attire video: bride’s gown", icon: Video, who: "Ronke Bello", meta: "Wedding Sat 7 Nov. Due Sat 17 Oct. Yesterday, 19:12", status: "Under Review", tone: "action", href: "/staff/candidates/c16" },
];

const returned: Doc[] = [
  { id: "d5", type: "Parental consent letter, version 1", icon: FileCheck2, who: "Tunde Bakare", meta: "Returned yesterday: missing signature. Due Tue 21 Oct", status: "Returned for Correction", tone: "bad", href: "/staff/candidates/c5" },
];

function Row({ d }: { d: Doc }) {
  const Icon = d.icon;
  return (
    <li>
      <Card className="flex flex-wrap items-center gap-4 p-4 sm:px-5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-sunken text-ink-2">
          <Icon className="size-4.5" aria-hidden />
        </span>
        <div className="min-w-[220px] flex-1">
          <p className="text-[14.5px] font-semibold">{d.type}</p>
          <p className="mt-0.5 flex items-center gap-2 text-[13.5px] text-ink-2">
            <Avatar name={d.who} size={20} />
            {d.who}
          </p>
          <p className="mt-0.5 text-[12.5px] text-muted">{d.meta}</p>
        </div>
        <StatusPill tone={d.tone}>{d.status}</StatusPill>
        <ButtonLink href={d.href} size="sm" variant={d.tone === "action" ? "primary" : "secondary"}>
          {d.tone === "action" ? "Review" : "Open case"}
        </ButtonLink>
      </Card>
    </li>
  );
}

export default function DocumentsQueue() {
  return (
    <AppShell user={user} variant="staff">
      <div className="mx-auto max-w-[920px]">
        <h1 className="t-h1">Documents</h1>
        <p className="mt-2 max-w-[62ch] text-[15.5px] leading-relaxed text-ink-2">
          Photo IDs, consent letters, nuclear-introduction letters and attire videos waiting for you, oldest first.
          Returning a document always needs a comment for the candidate.
        </p>
        <h2 className="t-h3 mt-8">To review <span className="font-normal text-muted tabular-nums">{toReview.length}</span></h2>
        <ul className="mt-3 space-y-2.5">
          {toReview.map((d) => (
            <Row key={d.id} d={d} />
          ))}
        </ul>
        <h2 className="t-h3 mt-8">Returned, waiting on the candidate <span className="font-normal text-muted tabular-nums">{returned.length}</span></h2>
        <ul className="mt-3 space-y-2.5">
          {returned.map((d) => (
            <Row key={d.id} d={d} />
          ))}
        </ul>
      </div>
    </AppShell>
  );
}
