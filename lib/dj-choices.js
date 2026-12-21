// Shared by the bilingual form and the lead handler. Names are exact HighLevel
// Requested DJ options. The public artist IDs are stable across languages.
export const djChoices = {
  drew:   { name: "Drew Segura", rate: "2,750", ceremonyIncluded: true },
  atomic: { name: "DJ Atomic",   rate: "2,500", ceremonyIncluded: false },
  naqeeb: { name: "DJ Naqeeb",   rate: "1,950" },
  rere:   { name: "DJ ReRe",     rate: "1,950" },
  phil:   { name: "DJ Phil",     rate: "1,950" },
  recommend: { name: "Help me choose a DJ" },
  "": { name: "No preference yet" },
};

export const ceremonyPrice = 250;
export const artistRate = (artist) => Number(artist.rate.replaceAll(",", ""));
export const rateWithCeremony = (artist) =>
  artistRate(artist) + (artist.ceremonyIncluded ? 0 : ceremonyPrice);

// Snapshot the selected coverage when the inquiry is received. No price or
// translated display label from the browser is used for an internal alert.
export function djRequest(artist, wedding, ceremony) {
  if (typeof artist !== "string" || !Object.hasOwn(djChoices, artist)) return null;
  const dj = djChoices[artist];
  const request = { requestedDj: dj.name };
  if (!wedding || !dj.rate) return request;
  const addCeremony = dj.ceremonyIncluded === false && ceremony === true;
  const rate = addCeremony ? rateWithCeremony(dj) : artistRate(dj);
  request.startingRate = "$" + rate.toLocaleString("en-US");
  if (dj.ceremonyIncluded) request.ceremonyCoverage = "On-site ceremony included";
  if (dj.ceremonyIncluded === false) {
    request.ceremonyCoverage = addCeremony ? "On-site ceremony requested" : "No ceremony selected";
  }
  return request;
}
