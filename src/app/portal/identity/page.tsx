import { redirect } from "next/navigation";

// The photo ID is now part of the full registration form (Update v2 §2.1 step 5).
export default function IdentityPage() {
  redirect("/portal/form");
}
