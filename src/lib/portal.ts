import "server-only";
import { cookies } from "next/headers";
import { personas, rebuildForWeddingDate, type Persona, type PersonaId } from "./portal-data";
import { parseWeddingChanges, WEDDING_CHANGE_COOKIE } from "./wedding-change";

export const PERSONA_COOKIE = "fd-demo-persona";

/** The candidate whose portal is being viewed. Prototype stand-in for the signed-in session. */
export async function getPersona(): Promise<Persona> {
  const jar = await cookies();
  const id = jar.get(PERSONA_COOKIE)?.value as PersonaId | undefined;
  const persona = (id && personas[id]) || personas.tunde;
  // A wedding date the counsellor changed (stored in a cookie until there is a backend).
  const caseRef = persona.proposal?.kind === "active" ? persona.proposal.caseRef : undefined;
  const change = caseRef ? parseWeddingChanges(jar.get(WEDDING_CHANGE_COOKIE)?.value)[caseRef] : undefined;
  const rebuild = rebuildForWeddingDate[persona.id];
  return change && rebuild ? rebuild(change.date, change) : persona;
}
