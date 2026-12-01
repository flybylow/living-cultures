import { NextResponse } from "next/server";

// Server-side only: reads AIRLABS_API_KEY from env (never shipped to the client).
// Returns today's real Brussels (BRU) departure destinations with coordinates,
// resolved from a bundled airport table. The static prototype fetches /api/flights.
export const runtime = "nodejs";
export const revalidate = 1800; // 30 min

type Airport = { city: string; lat: number; lon: number };

const AIRPORTS: Record<string, Airport> = {
  LHR:{city:"London",lat:51.47,lon:-0.45}, LGW:{city:"London",lat:51.15,lon:-0.18}, LCY:{city:"London",lat:51.50,lon:0.05},
  CDG:{city:"Paris",lat:49.01,lon:2.55}, ORY:{city:"Paris",lat:48.73,lon:2.38},
  AMS:{city:"Amsterdam",lat:52.31,lon:4.76}, FRA:{city:"Frankfurt",lat:50.04,lon:8.56}, MUC:{city:"Munich",lat:48.35,lon:11.79},
  BER:{city:"Berlin",lat:52.37,lon:13.50}, HAM:{city:"Hamburg",lat:53.63,lon:10.00}, DUS:{city:"Dusseldorf",lat:51.29,lon:6.77},
  STR:{city:"Stuttgart",lat:48.69,lon:9.22}, CGN:{city:"Cologne",lat:50.87,lon:7.14}, NUE:{city:"Nuremberg",lat:49.50,lon:11.08},
  ZRH:{city:"Zurich",lat:47.46,lon:8.55}, GVA:{city:"Geneva",lat:46.24,lon:6.11}, VIE:{city:"Vienna",lat:48.11,lon:16.57},
  MAD:{city:"Madrid",lat:40.47,lon:-3.56}, BCN:{city:"Barcelona",lat:41.30,lon:2.08}, VLC:{city:"Valencia",lat:39.49,lon:-0.48},
  SVQ:{city:"Seville",lat:37.42,lon:-5.89}, BIO:{city:"Bilbao",lat:43.30,lon:-2.91}, AGP:{city:"Malaga",lat:36.67,lon:-4.50},
  PMI:{city:"Palma",lat:39.55,lon:2.73}, LIS:{city:"Lisbon",lat:38.77,lon:-9.13}, OPO:{city:"Porto",lat:41.24,lon:-8.68},
  FAO:{city:"Faro",lat:37.01,lon:-7.97}, FCO:{city:"Rome",lat:41.80,lon:12.24}, MXP:{city:"Milan",lat:45.63,lon:8.72},
  LIN:{city:"Milan",lat:45.45,lon:9.28}, VCE:{city:"Venice",lat:45.50,lon:12.35}, NAP:{city:"Naples",lat:40.88,lon:14.29},
  BLQ:{city:"Bologna",lat:44.53,lon:11.30}, CTA:{city:"Catania",lat:37.47,lon:15.07}, PMO:{city:"Palermo",lat:38.18,lon:13.10},
  BRI:{city:"Bari",lat:41.14,lon:16.76}, CAG:{city:"Cagliari",lat:39.25,lon:9.06}, NCE:{city:"Nice",lat:43.66,lon:7.21},
  LYS:{city:"Lyon",lat:45.72,lon:5.08}, MRS:{city:"Marseille",lat:43.44,lon:5.21}, TLS:{city:"Toulouse",lat:43.63,lon:1.37},
  BOD:{city:"Bordeaux",lat:44.83,lon:-0.72}, NTE:{city:"Nantes",lat:47.15,lon:-1.61},
  CPH:{city:"Copenhagen",lat:55.62,lon:12.65}, ARN:{city:"Stockholm",lat:59.65,lon:17.92}, GOT:{city:"Gothenburg",lat:57.67,lon:12.29},
  OSL:{city:"Oslo",lat:60.19,lon:11.10}, HEL:{city:"Helsinki",lat:60.32,lon:24.96}, DUB:{city:"Dublin",lat:53.42,lon:-6.27},
  MAN:{city:"Manchester",lat:53.35,lon:-2.27}, EDI:{city:"Edinburgh",lat:55.95,lon:-3.37},
  WAW:{city:"Warsaw",lat:52.17,lon:20.97}, KRK:{city:"Krakow",lat:50.08,lon:19.80}, PRG:{city:"Prague",lat:50.10,lon:14.26},
  BUD:{city:"Budapest",lat:47.44,lon:19.26}, OTP:{city:"Bucharest",lat:44.57,lon:26.10}, SOF:{city:"Sofia",lat:42.69,lon:23.41},
  ZAG:{city:"Zagreb",lat:45.74,lon:16.07}, SPU:{city:"Split",lat:43.54,lon:16.30}, DBV:{city:"Dubrovnik",lat:42.56,lon:18.27},
  TIA:{city:"Tirana",lat:41.41,lon:19.72}, ATH:{city:"Athens",lat:37.94,lon:23.94}, SKG:{city:"Thessaloniki",lat:40.52,lon:22.97},
  HER:{city:"Heraklion",lat:35.34,lon:25.18}, RHO:{city:"Rhodes",lat:36.41,lon:28.09}, CFU:{city:"Corfu",lat:39.60,lon:19.91},
  IST:{city:"Istanbul",lat:41.26,lon:28.74}, SAW:{city:"Istanbul",lat:40.90,lon:29.31}, AYT:{city:"Antalya",lat:36.90,lon:30.79},
  MLA:{city:"Malta",lat:35.86,lon:14.48}, LCA:{city:"Larnaca",lat:34.88,lon:33.63}, TLV:{city:"Tel Aviv",lat:32.01,lon:34.89},
  BEY:{city:"Beirut",lat:33.82,lon:35.49}, AMM:{city:"Amman",lat:31.72,lon:35.99}, CAI:{city:"Cairo",lat:30.11,lon:31.40},
  HRG:{city:"Hurghada",lat:27.18,lon:33.80}, SSH:{city:"Sharm el-Sheikh",lat:27.98,lon:34.39},
  CMN:{city:"Casablanca",lat:33.37,lon:-7.59}, RAK:{city:"Marrakesh",lat:31.61,lon:-8.04}, TNG:{city:"Tangier",lat:35.73,lon:-5.92},
  TUN:{city:"Tunis",lat:36.85,lon:10.23}, ALG:{city:"Algiers",lat:36.69,lon:3.21}, ORN:{city:"Oran",lat:35.62,lon:-0.62},
  TFS:{city:"Tenerife",lat:28.04,lon:-16.57}, LPA:{city:"Gran Canaria",lat:27.93,lon:-15.39}, ACE:{city:"Lanzarote",lat:28.95,lon:-13.60},
  DKR:{city:"Dakar",lat:14.67,lon:-17.49}, ABJ:{city:"Abidjan",lat:5.26,lon:-3.93}, ACC:{city:"Accra",lat:5.61,lon:-0.17},
  LOS:{city:"Lagos",lat:6.58,lon:3.32}, COO:{city:"Cotonou",lat:6.36,lon:2.38}, DLA:{city:"Douala",lat:4.01,lon:9.72},
  ADD:{city:"Addis Ababa",lat:8.98,lon:38.80}, NBO:{city:"Nairobi",lat:-1.32,lon:36.93}, KGL:{city:"Kigali",lat:-1.97,lon:30.14},
  EBB:{city:"Entebbe",lat:0.04,lon:32.44}, BJM:{city:"Bujumbura",lat:-3.32,lon:29.32}, FIH:{city:"Kinshasa",lat:-4.39,lon:15.44},
  LAD:{city:"Luanda",lat:-8.86,lon:13.23}, DAR:{city:"Dar es Salaam",lat:-6.87,lon:39.20}, ZNZ:{city:"Zanzibar",lat:-6.22,lon:39.22},
  JNB:{city:"Johannesburg",lat:-26.13,lon:28.24}, DXB:{city:"Dubai",lat:25.25,lon:55.36}, DOH:{city:"Doha",lat:25.27,lon:51.61},
  AUH:{city:"Abu Dhabi",lat:24.43,lon:54.65}, RUH:{city:"Riyadh",lat:24.96,lon:46.70}, JED:{city:"Jeddah",lat:21.68,lon:39.16},
  JFK:{city:"New York",lat:40.64,lon:-73.78}, EWR:{city:"New York",lat:40.69,lon:-74.17}, IAD:{city:"Washington",lat:38.95,lon:-77.46},
  YUL:{city:"Montreal",lat:45.47,lon:-73.74}, GRU:{city:"Sao Paulo",lat:-23.43,lon:-46.47},
  BKK:{city:"Bangkok",lat:13.69,lon:100.75}, DEL:{city:"Delhi",lat:28.56,lon:77.10}, BOM:{city:"Mumbai",lat:19.09,lon:72.87},
  PVG:{city:"Shanghai",lat:31.14,lon:121.80}, PEK:{city:"Beijing",lat:40.08,lon:116.58}, HKG:{city:"Hong Kong",lat:22.31,lon:113.91}
};

let cache: { ts: number; data: unknown } | null = null;
const TTL = 1000 * 60 * 25;

export async function GET() {
  const key = process.env.AIRLABS_API_KEY;
  if (!key) return NextResponse.json({ ok: false, error: "no_key" });
  if (cache && Date.now() - cache.ts < TTL) return NextResponse.json(cache.data);
  try {
    const url = `https://airlabs.co/api/v9/schedules?dep_iata=BRU&_fields=arr_iata&api_key=${key}`;
    const r = await fetch(url, { next: { revalidate: 1800 } });
    if (!r.ok) throw new Error("airlabs " + r.status);
    const j = (await r.json()) as { response?: Array<{ arr_iata?: string }> };
    const rows = Array.isArray(j.response) ? j.response : [];
    const seen = new Set<string>();
    const destinations: Array<{ iata: string; city: string; lat: number; lon: number }> = [];
    for (const row of rows) {
      const ia = row?.arr_iata;
      if (!ia || seen.has(ia)) continue;
      seen.add(ia);
      const a = AIRPORTS[ia];
      if (a) destinations.push({ iata: ia, city: a.city, lat: a.lat, lon: a.lon });
    }
    const data = {
      ok: true, live: destinations.length > 0, airport: "BRU",
      count: destinations.length, unresolved: seen.size - destinations.length,
      destinations, fetched: new Date().toISOString(),
    };
    cache = { ts: Date.now(), data };
    return NextResponse.json(data);
  } catch (e) {
    return NextResponse.json({ ok: false, error: String((e as Error)?.message || e) });
  }
}
