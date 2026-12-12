import { NextResponse } from "next/server";
import {
  HEROES,
  PRO_COMPS,
  SYNERGIES,
  TOP_COMPS,
  TOP_COMPS_ACADEMY,
  TOP_COMPS_PRO,
} from "@/data/heroes";
import { ITEMS } from "@/data/items";
import { getServerAccess } from "@/lib/license/session";

/**
 * Authenticated catalog dump. Unauthenticated callers get 401 —
 * do not rely on client-bundled JSON as the paywall boundary.
 */
export async function GET() {
  const access = await getServerAccess();
  if (!access.ok) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  return NextResponse.json({
    heroes: HEROES,
    items: ITEMS,
    synergies: SYNERGIES,
    topComps: TOP_COMPS,
    topCompsPro: TOP_COMPS_PRO,
    topCompsAcademy: TOP_COMPS_ACADEMY,
    proComps: PRO_COMPS,
  });
}
