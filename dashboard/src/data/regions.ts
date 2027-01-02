// Analyst geography for the existing market inventory. EU institutions and US
// states are assigned to their parent region; transcontinental markets are
// assigned once for consistent counts (Türkiye in MENA, Russia in Europe).
export const regionOptions = [
  ['apac','Asia Pacific'],
  ['central-asia','Central Asia'],
  ['europe','Europe'],
  ['north-america','North America'],
  ['latin-america','Latin America & Caribbean'],
  ['mena','Middle East & North Africa'],
  ['africa','Sub-Saharan Africa'],
  ['other','Other / global'],
] as const
const membership: Record<string,string> = {}
const sets: Record<string,string> = {
  apac:'AU NZ CN HK MO TW JP KR KP MN IN PK BD LK NP BT MV AF SG MY ID VN TH PH KH LA MM BN TL PG FJ SB VU NC WS TO KI NR TV FM MH PW GU AS MP CK NU',
  'central-asia':'KZ KG TJ TM UZ',
  europe:'EU GB DE FR NL IE LT DK SE FI IT ES AT PL NO GR PT CZ HU RO SK BG HR CH UA BY RU IS RS AL BA MK ME MD AD LI GL FO GI GG JE IM VA MC SM BE CY EE LV LU MT SI XK AM AZ GE',
  'north-america':'US CA BM PM',
  'latin-america':'MX BR CL CR CO PE AR EC DO SV VE BB CU UY PY BO GY SR GT PA HN NI JM TT BZ AG BS DM GD HT KN LC VC PR AW CW SX BQ KY VG VI AI MS TC FK GF GP MQ BL MF',
  mena:'TR IL SA AE QA EG KW DZ TN LB IR JO OM BH MA IQ YE SY LY PS',
  africa:'ZA NG KE GH AO MG ET UG ZW TZ RW CM SN BW CI CD NA ML BF NE TD GA CG MZ ZM MW LS SZ MU GN SL LR TG BJ MR ER DJ CF GQ SO SD SS CV KM SC ST BI RE YT',
}
for (const [region,codes] of Object.entries(sets)) for (const code of codes.split(' ')) membership[code]=region
export function regionFor(market: string): string {
  return market.startsWith('US-') ? 'north-america' : membership[market] || 'other'
}
export function matchesRegion(market: string,region?: string): boolean {
  return !region || regionFor(market) === region
}
export function regionLabel(region: string): string {
  return regionOptions.find(([id])=>id===region)?.[1] || 'All regions'
}
