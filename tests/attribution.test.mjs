import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { sourcePage, sourceLabel, publicPath, visit, cleanAttribution, dimensions } from "../lib/lead/attribution.js";
const origin = "https://xpressdjs.com";
const open = (path, ref = "", first) => visit(new URL(path, origin), ref, first);

test("only known Xpress routes, without query parameters, reach source labels", () => {
  for (const url of ["https://foreign.example/pricing/", origin + "/unknown/private", "javascript:abc",
      origin + "/pricing/@example", origin + "/wedding-blog/unpublished/", origin + "/es//", null]) {
    assert.equal(sourcePage(url), "");
    assert.equal(sourceLabel(url), "Website — Check Availability");
  }
  assert.equal(sourcePage(origin + "/es/pricing?notes=private#test"), origin + "/es/pricing/");
  assert.equal(sourceLabel(origin + "/es/djatomic/"), "Website — DJ Atomic");
  assert.equal(sourceLabel(origin + "/es/"), "Website — Home");
  assert.equal(sourceLabel(origin + "/palm-beach-wedding-dj/"), "Website — Palm Beach Wedding DJ");
});

test("published guides have safe campaign paths", () => {
  for (const [dir, prefix] of [["blog", "/"], ["blogEs", "/es/"]]) {
    for (const file of readdirSync(new URL("../src/content/"+dir, import.meta.url))) {
      if (!file.endsWith(".md")) continue;
      const path = prefix + "wedding-blog/" + file.slice(0,-3) + "/";
      assert.equal(publicPath(path), path);
      assert.equal(open(path).article, file.slice(0,-3));
    }
  }
});

test("first discovery, latest editorial assist, and artist preference are distinct", () => {
  const first = open("/es/?utm_source=ig&utm_medium=paid-social&utm_campaign=miami_weddings_2027&utm_content=reel_02");
  const story = open("/wedding-blog/eastpointe-country-club-wedding-live-sax/", "", first);
  const dj = open("/dj-drew-segura/?utm_source=facebook", "", story);
  assert.deepEqual(dimensions(dj), {entry_source:"instagram",entry_medium:"paid_social",entry_campaign:"miami_weddings_2027",
    entry_content:"reel_02",landing_path:"/es/",assisted_article:"eastpointe-country-club-wedding-live-sax",
    story_venue:"eastpointe",viewed_artist:"drew"});
  const guide = open("/wedding-blog/music-trends-for-weddings-in-south-florida/", "", dj);
  assert.equal(guide.venue, "");
  assert.equal(guide.artist, "drew");
});

test("referral classification drops raw data and ignores invalid or unapproved fields", () => {
  assert.equal(open("/", "https://www.google.com/search?q=private").medium, "organic");
  assert.equal(open("/", "https://l.instagram.com/?u=private").source, "instagram");
  assert.equal(open("/", "https://google.com.evil.com/").source, "referral");
  assert.equal(open("/", origin + "/pricing/").source, "direct");
  assert.equal(cleanAttribution({allowed:false, landing:"/", source:"google"}), null);
  const data = open("/pricing/?utm_campaign=anna-smith&utm_medium=ana@test.com&utm_content=ad-3055550178&fbclid=123");
  assert.deepEqual(dimensions(cleanAttribution({...data,venue:"private",article:"unknown",artist:"private"})),
    {entry_source:"direct",entry_medium:"direct",landing_path:"/pricing/"});
});
