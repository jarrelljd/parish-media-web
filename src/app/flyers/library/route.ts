// GET /flyers/library -> the library's designs, for the Clip app (its Flyers tab). Read only.
// Needs "Authorization: Bearer <FLYER_API_KEY>"; off when FLYER_API_KEY isn't set. Placeholders are left out.

import { createHmac, timingSafeEqual } from "crypto";
import { flyerSynonyms } from "@/data/flyers";
import { indexTemplates, searchFlyers } from "@/lib/flyerSearch";
import { seasonalSearches } from "@/lib/flyerSeasons";
import { listTemplates } from "@/lib/flyers/store";

function allowed(req: Request) {
  const key = process.env.FLYER_API_KEY;
  if (!key) return false;
  const hash = (s: string) => createHmac("sha256", "cmp").update(s).digest();
  return timingSafeEqual(hash(req.headers.get("authorization") ?? ""), hash(`Bearer ${key}`));
}

export async function GET(req: Request) {
  if (!allowed(req)) return Response.json({ error: "Not allowed" }, { status: 401 });
  const stored = await listTemplates();
  const index = indexTemplates(stored);
  return Response.json(
    {
      templates: stored.map(({ id, event, designName, category, keywords, canvaUrl, thumbnail }) => ({
        id,
        event,
        designName,
        category,
        keywords,
        canvaUrl,
        thumbnail,
      })),
      seasonal: seasonalSearches()
        .filter((s) => searchFlyers(index, s, null).length > 0)
        .slice(0, 3),
      synonyms: flyerSynonyms,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
