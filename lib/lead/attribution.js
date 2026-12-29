// Public, non-personal reporting dimensions shared by the browser and Pages.
// Never pass arbitrary paths, referrers, search terms or click IDs to the CRM.
const blogPrefix = "/wedding-blog/";
const routes = {
  "/": "Home", "/check-availability": "Check Availability", "/pricing": "Pricing",
  "/the-experience": "Weddings", "/djs": "DJ Lineup",
  "/dj-drew-segura": "Drew Segura", "/djatomic": "DJ Atomic",
  "/djphil": "Additional Artists", "/djrere": "Additional Artists", "/djnaqeeb": "Additional Artists",
  "/wedding-dj-miami": "Miami Wedding DJ", "/services/fort-lauderdale-wedding-dj": "Fort Lauderdale Wedding DJ",
  "/palm-beach-wedding-dj": "Palm Beach Wedding DJ", "/services/djs": "South Florida Wedding DJ",
  "/services/av-rentals": "A/V Rentals", "/corporate-events": "Corporate Events",
  "/south-florida-photo-booth-rental": "Photo Booth", "/glam-booth": "Photo Booth",
  "/keychain-photo-booth-station": "Photo Booth", "/epic-extras-1": "Epic Extras",
  "/wedding-content-creator": "Wedding Content", "/wedding-blog": "Blog",
  "/lgbtq-wedding-dj-south-florida": "Weddings", "/links": "Social Links", "/drew-links": "Drew Links", "/reviews": "Reviews",
  "/about-xpress-entertainment": "About", "/services": "Services", "/vibo": "Planning App",
};
const extras = ["co2-cannon", "cold-sparks", "dancing-on-the-clouds", "hora-loca", "lighting", "live-musicians"];
for (const slug of extras) routes["/epic-extras-1/" + slug] = "Epic Extras";

// Post slugs are the closed vocabulary for article assists. A submitted venue
// or a visitor's search query is never an analytics dimension.
const articles = new Set([
  "10-best-indoor-wedding-venues-in-south-florida",
  "30-stunning-outdoor-wedding-venues-in-south-florida",
  "anita-abia-briza-on-the-bay",
  "choosing-the-perfect-first-dance-song-for-your-wedding",
  "dancing-on-the-clouds-first-dance-south-florida",
  "dj-vs-live-band-which-is-right-for-your-wedding",
  "eastpointe-country-club-wedding-live-sax",
  "how-much-does-a-wedding-dj-cost-south-florida",
  "how-to-choose-the-perfect-dj-for-your-wedding",
  "how-to-create-a-personalized-wedding-soundtrack",
  "how-to-keep-the-dance-floor-packed-all-night",
  "incorporating-your-cultural-background-into-your-wedding-music",
  "legal-requirements-for-getting-married-in-florida",
  "multicultural-wedding-dj-south-florida",
  "music-trends-for-weddings-in-south-florida",
  "planning-a-destination-wedding-in-south-florida",
  "planning-your-wedding-day-timeline-with-your-dj",
  "saman-alejandro-villa-toscana-miami-wedding-dj",
  "the-role-of-a-dj-in-a-wedding-more-than-just-music",
  "unique-wedding-music-ideas-going-beyond-the-traditional",
  "wedding-dj-horror-stories-and-how-to-avoid-them",
  "zianny-dominic-rainy-day-villa-toscana-wedding",
]);
const venues = {
  "anita-abia-briza-on-the-bay": "briza-on-the-bay",
  "eastpointe-country-club-wedding-live-sax": "eastpointe",
  "saman-alejandro-villa-toscana-miami-wedding-dj": "villa-toscana",
  "zianny-dominic-rainy-day-villa-toscana-wedding": "villa-toscana",
};

export function publicPath(path) {
  if (typeof path !== "string") return "";
  const normalized = path.replace(/^\/es(?=\/|$)/, "").replace(/\/$/, "") || "/";
  if (!path.startsWith("/") || path.includes("//")) return "";
  if (!Object.hasOwn(routes, normalized) &&
      !(normalized.startsWith(blogPrefix) && articles.has(normalized.slice(blogPrefix.length)))) return "";
  return path.replace(/\/$/, "") + "/";
}

export function sourcePage(value) {
  if (typeof value !== "string") return "";
  try {
    const url = new URL(value);
    if (!["https://xpressdjs.com", "https://www.xpressdjs.com"].includes(url.origin)) return "";
    const path = publicPath(url.pathname);
    return path ? "https://xpressdjs.com" + path : "";
  } catch { return ""; }
}

export function sourceLabel(value) {
  const url = sourcePage(value);
  if (!url) return "Website — Check Availability";
  const path = new URL(url).pathname.replace(/^\/es(?=\/)/, "").replace(/\/$/, "") || "/";
  const name = path.startsWith(blogPrefix) ? "Blog" : routes[path];
  return "Website — " + (name || "Check Availability");
}

const sources = ["instagram", "facebook", "google", "bing", "tiktok", "youtube", "pinterest",
  "zola", "weddingwire", "theknot", "planner", "venue", "newsletter", "xpress", "meta", "referral", "direct"];
const media = ["social", "paid_social", "organic_social", "organic", "cpc", "ppc", "paid", "email", "qr", "referral", "direct"];
const aliases = { ig: "instagram", fb: "facebook", "l.instagram.com": "instagram", "m.facebook.com": "facebook",
  "l.facebook.com": "facebook", "youtu.be": "youtube", the_knot: "theknot" };
function pick(value, choices) {
  if (typeof value !== "string") return "";
  const s = value.trim().toLowerCase().replace(/[ -]/g, "_");
  const key = Object.hasOwn(aliases, s) ? aliases[s] : s;
  return choices.includes(key) ? key : "";
}

// Allow business terms and short creative numbers, never free-form ad text.
const words = new Set(("wedding weddings bodas dj djs xpress drew atomic lineup booth photo glam lux " +
  "miami fort lauderdale broward palm beach south florida eastpointe briza bay on the villa toscana " +
  "pricing availability spring summer fall winter holiday engagement season showcase expo open house " +
  "reel reels story stories bio profile post video feed live set campaign ad ads test launch " +
  "social organic paid search music dance floor sax lighting production extras corporate venue planner " +
  "brand consultation en es english spanish bilingual latin caribbean multicultural retargeting").split(" "));
function tag(value) {
  if (typeof value !== "string" || value.length > 60) return "";
  const key = value.toLowerCase().trim().replace(/ +/g, "-");
  const parts = key.split(/[-_]/);
  return parts.length <= 8 && parts.filter(p => /^\d+$/.test(p)).length <= 1 &&
    parts.some(p => words.has(p)) && parts.every(p => words.has(p) || /^(?:\d{1,2}|20\d\d)$/.test(p)) ? key : "";
}

export function cleanAttribution(value) {
  if (value?.allowed !== true) return null;
  const landing = publicPath(value.landing);
  const source = pick(value.source, sources);
  if (!landing || !source) return null;
  const article = articles.has(value.article) ? value.article : "";
  return { allowed: true, landing, source, medium: pick(value.medium, media),
    campaign: tag(value.campaign), content: tag(value.content), article,
    venue: article ? venues[article] || "" : "",
    artist: pick(value.artist, ["drew", "atomic"]) };
}

export function visit(url, referrer, first) {
  const landing = publicPath(url.pathname);
  if (!landing) return first;
  const path = landing.replace(/^\/es\//, "/");
  const article = path.startsWith(blogPrefix) ? path.slice(blogPrefix.length, -1) : "";
  const artist = path === "/djatomic/" ? "atomic" : path === "/dj-drew-segura/" ? "drew" : "";
  if (first) return cleanAttribution({ ...first, article: article || first.article, artist: artist || first.artist });
  let host = "";
  try {
    const ref = new URL(referrer);
    if (ref.origin !== url.origin && !/^(www\.)?xpressdjs\.com$/.test(ref.hostname)) host = ref.hostname;
  } catch { /* direct */ }
  const q = url.searchParams;
  const tagged = pick(q.get("utm_source"), sources);
  const domain = host.replace(/^www\./, "").replace(/\.com$/, "");
  const detected = host.endsWith(".com") || host === "youtu.be"
    ? pick(host, sources) || pick(domain, sources) : "";
  const source = tagged || detected || (host ? "referral" : "direct");
  const medium = pick(q.get("utm_medium"), media) || (tagged ? "" :
    source === "direct" ? "direct" : ["google", "bing"].includes(source) ? "organic" : "referral");
  return cleanAttribution({ allowed: true, landing, source, medium, campaign: q.get("utm_campaign"),
    content: q.get("utm_content"), article, artist });
}

// Only these named, validated values enter GA events, never a form object.
export function dimensions(data) {
  if (!data) return {};
  return Object.fromEntries(Object.entries({
    entry_source: data.source, entry_medium: data.medium, entry_campaign: data.campaign,
    entry_content: data.content, landing_path: data.landing, assisted_article: data.article,
    story_venue: data.venue, viewed_artist: data.artist,
  }).filter(([, value]) => value));
}
