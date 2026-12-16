// /ads.txt for AdSense. Written from src/lib/monetization.ts, so it can never
// list a publisher id while ads are off. Google's crawler reads it at the root
// of the domain; a file with only comments is valid and authorises no seller.
import type { APIRoute } from "astro";
import { adsTxtBody } from "../lib/monetization";

export const GET: APIRoute = () =>
  new Response(adsTxtBody(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
