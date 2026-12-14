// location.mjs
var clean = (s) => String(s || "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*#`]/g, "").replace(/\s+/g, " ").trim();
function publishedLocation(page) {
  const raw = String(page.text || "").split(/## (?:Related|Featured|You Might)/i)[0];
  const lines = raw.split("\n").map(clean).filter(Boolean);
  const reject = /^(?:not stated|tbd|to be (?:announced|decided|confirmed)|location.*revealed|venue.*announced|register|apply|share|when|contact|https?:|\d)/i;
  let venue = null, evidence = null;
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^(?:📍\s*)?(?:(?:final|event|hackathon)\s+)?(?:venue|location|where|address)\s*[:–-]?\s*(.*)$/i);
    if (!m) continue;
    let value = m[1] || lines[i + 1] || "";
    if (reject.test(value) || value.length < 3 || /^(?:date|time|online|virtual)$/i.test(value)) continue;
    const following = lines[i + 2];
    if (!m[1] && following && /\b(?:road|street|nagar|district|campus|india|tamil nadu|karnataka|punjab)\b|\b\d{6}\b/i.test(following) && following.length < 180) value += ", " + following;
    venue = clean(value).slice(0, 250);
    evidence = lines.slice(i, i + 3).join(" ").slice(0, 500);
    break;
  }
  if (!venue) {
    const at = raw.slice(0, 3e3).match(/In.person\s*@\s*([^\n)]{4,200})/i);
    if (at) {
      venue = clean(at[1].split(/\s[-–]\s*(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)/i)[0]);
      evidence = clean(at[0]);
    }
  }
  if (!venue) {
    const m = raw.match(/(?:held|takes? place|hosted)\s+(?:at|in)\s+([^.!?\n]{4,180})/i);
    if (m && !reject.test(clean(m[1]))) {
      venue = clean(m[1]);
      evidence = clean(m[0]);
    }
  }
  const online = /\b(?:online event|virtual event|mode\s*:\s*online|happening\s+online)\b/i.test(raw);
  return { venue: venue || null, location_label: venue || (online ? "Online \xB7 no physical venue" : "Venue not published"), location_evidence: evidence, location_source: page.page_metadata?.canonical || page.url, location_checked_at: (/* @__PURE__ */ new Date()).toISOString() };
}

// dist/domain.js
function safeUrl(value) {
  try {
    const u = new URL(value);
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    const h = u.hostname.toLowerCase();
    if (h === "localhost" || h.endsWith(".local") || h === "::1" || /^\d+(\.\d+){3}$/.test(h)) return null;
    return u.href;
  } catch {
    return null;
  }
}
function isoDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(value)) return null;
  const v = value.length === 10 ? value + "T00:00:00+05:30" : /[zZ]|[+-]\d{2}:?\d{2}$/.test(value) ? value : value + "+05:30";
  const n = new Date(v);
  return Number.isNaN(+n) ? null : n.toISOString();
}
function canonicalName(s) {
  return String(s || "").toLowerCase().replace(/\b(20\d{2}|edition|hackathon|the)\b/g, "").replace(/[^a-z0-9]/g, "");
}

// extract.mjs
var MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
var clean2 = (s) => String(s || "").replace(/\*\*/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[ \t]+/g, " ").trim();
var toISO = (year, month, day) => {
  const s = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  return isoDate(s) ? s : null;
};
function parsePublishedDates(text) {
  const s = clean2(text).replace(/(\d{1,2})\s+(Jan\w*|Feb\w*|Mar\w*|Apr\w*|May|Jun\w*|Jul\w*|Aug\w*|Sep\w*|Oct\w*|Nov\w*|Dec\w*)['’]?\s*(\d{2})\b/gi, "$1 $2 20$3");
  let m;
  if (m = s.match(/\b(20\d{2})-(\d{2})-(\d{2})/)) return { start: toISO(+m[1], +m[2], +m[3]), end: null, evidence: m[0] };
  if (m = s.match(/\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+(\d{1,2})(?:st|nd|rd|th)?\s*[-–—]\s*(\d{1,2})(?:st|nd|rd|th)?[,]?\s+(20\d{2})/i)) return { start: toISO(+m[4], MONTHS[m[1].slice(0, 3).toLowerCase()], +m[2]), end: toISO(+m[4], MONTHS[m[1].slice(0, 3).toLowerCase()], +m[3]), evidence: m[0] };
  if (m = s.match(/\b(\d{1,2})\s*[-–—]\s*(\d{1,2})\s+(Jan\w*|Feb\w*|Mar\w*|Apr\w*|May|Jun\w*|Jul\w*|Aug\w*|Sep\w*|Oct\w*|Nov\w*|Dec\w*)[,]?\s+(20\d{2})/i)) return { start: toISO(+m[4], MONTHS[m[3].slice(0, 3).toLowerCase()], +m[1]), end: toISO(+m[4], MONTHS[m[3].slice(0, 3).toLowerCase()], +m[2]), evidence: m[0] };
  if (m = s.match(/\b(\d{1,2})(?:st|nd|rd|th)?\s+(Jan\w*|Feb\w*|Mar\w*|Apr\w*|May|Jun\w*|Jul\w*|Aug\w*|Sep\w*|Oct\w*|Nov\w*|Dec\w*)[,]?\s+(20\d{2})/i)) return { start: toISO(+m[3], MONTHS[m[2].slice(0, 3).toLowerCase()], +m[1]), end: null, evidence: m[0] };
  if (m = s.match(/\b(Jan\w*|Feb\w*|Mar\w*|Apr\w*|May|Jun\w*|Jul\w*|Aug\w*|Sep\w*|Oct\w*|Nov\w*|Dec\w*)\s+(\d{1,2})(?:st|nd|rd|th)?[,]?\s+(20\d{2})/i)) return { start: toISO(+m[3], MONTHS[m[1].slice(0, 3).toLowerCase()], +m[2]), end: null, evidence: m[0] };
  if (m = s.match(/\b(\d{1,2})\/(\d{1,2})\/(\d{2}|20\d{2})\b/)) return { start: toISO(+m[3] < 100 ? 2e3 + +m[3] : +m[3], +m[2], +m[1]), end: null, evidence: m[0] };
  return { start: null, end: null, evidence: null };
}
function extractEvent(page, source, listingPages = []) {
  const raw = String(page.text || "").split(/## (?:Featured Opportunities|Related Opportunities|You Might Also Like)/i)[0], text = clean2(raw), url = safeUrl(page.page_metadata?.canonical || page.final_url || page.url);
  if (!url || text.length < 100) return null;
  let name = clean2((raw.match(/^#\s+(.+)$/m) || [])[1] || page.title || "").replace(/\s*[|–—]\s*(Devfolio|Unstop|Luma|Major League Hacking|Google Developer Groups).*$/i, "").trim();
  if (!name || /^(20\d{2}|hackathons|upcoming hackathons|discover|events|home|page not found|access denied|sign in|just a moment|san francisco|the world's largest developer community|get in front of developers at scale)$/i.test(name)) return null;
  if (!/hackathon|workshop|conference|competition|register|registration|applications|runs from|event|meetup/i.test(text)) return null;
  const dateSection = (text.match(/(?:Runs from|Event dates?|Date and time|When|Starts (?:on|at)?|Hackathon dates?)\s*[:\n]?\s*([\s\S]{0,180})/i) || [])[1];
  let dates = dateSection ? parsePublishedDates(dateSection) : { start: null, end: null, evidence: null };
  let listingEvidence = null;
  for (const listing of listingPages) {
    const blocks = String(listing.text || "").split(/(?=^###?\s)/m);
    const block = blocks.find((b) => {
      const title = (b.match(/^###?\s+(.+)/) || [])[1];
      return title && canonicalName(title) === canonicalName(name);
    });
    if (block) {
      listingEvidence = block;
      if (!dates.start) {
        const starts = (block.match(/Starts\s+([^\n]+)/i) || [])[1];
        if (starts) dates = parsePublishedDates(starts);
      }
      break;
    }
  }
  if (!dates.start) dates = parsePublishedDates(page.description || "");
  if (!dates.start) {
    const top = text.slice(0, 850);
    const candidate = parsePublishedDates(top);
    const before = candidate.evidence ? top.slice(0, top.indexOf(candidate.evidence)) : top;
    if (!/registration|applications|deadline/i.test(before)) dates = candidate;
  }
  let deadline = null;
  for (const m of text.matchAll(/(?:Application Deadline|Registration Deadline|Registration (?:ends|closes)|Apply before|Apply by|Register by|Last date (?:to|for) (?:apply|registration))\s*[:?\n]*\s*([^\n]{0,100})/gi)) {
    const d = parsePublishedDates(m[1]);
    if (d.start) {
      deadline = d.start;
      break;
    }
  }
  const individual = /Team\s*size\s*[:?\n]*\s*Individual Participation|Participation:\s*Individual only|Individual participation only/i.test(text);
  const team = individual ? ["", "1", "1"] : text.match(/Team\s*size\s*[:?\n]*\s*(\d{1,2})\s*[-–—]\s*(\d{1,2})/i) || text.match(/teams? of\s+(\d{1,2})\s*(?:to|[-–—])\s*(\d{1,2})/i);
  const eligibility = (text.match(/(?:^|\n)(?:#{1,4}\s*)?Eligibility\s*[:\n]+\s*([^\n]{2,500})/im) || [])[1] || (text.match(/(?:This (?:hackathon|event) is|Participation is) open to [^\n.]{5,250}[.]?/i) || [])[0] || "Not stated";
  const costs = (text.match(/(?:^|\n)(?:[-*]\s*)?(?:Registration costs\?|Registration Fee|Entry fee)\s*[:\n]+\s*([^\n]{1,90})/im) || [])[1] || (text.match(/[^\n.]{0,40}\bno registration fees?\b[^\n.]{0,60}/i) || [])[0];
  const prize = (text.match(/(?:^|\n)(?:[-*]\s*)?(?:Prize pool|Total prizes|Prize money)\s*[:\n]+\s*([^\n]{1,100})/im) || [])[1];
  const venue = publishedLocation(page).venue;
  const hosted = (text.match(/(?:#{1,4}\s*Hosted by|Organised by|Organized by|Organizer)\s*[:\n]+\s*([^\n]{3,100})/i) || [])[1];
  let mode = /online[^\n]{0,60}(?:offline|on.site)|hybrid/i.test(text) ? "hybrid" : /(?:Happening\s*\n*\s*Online|Mode:\s*Online|Online Event|Virtual event)/i.test(text) ? "online" : /(?:Happening\s*\n*\s*Offline|Mode:\s*(?:Offline|On.site)|In.person)/i.test(text) ? "onsite" : "not stated";
  if (mode === "not stated" && listingEvidence) mode = /\bOnline\b/i.test(listingEvidence) ? "online" : /Offline|On.site/i.test(listingEvidence) ? "onsite" : "not stated";
  const countdown = (text.match(/Applications close in\s*\n*\s*(\d+d:\d+h:\d+m)/i) || [])[0];
  const closed = (text.match(/(?:Registrations?|Applications?) (?:are |is )?closed|Event (?:has )?ended|Registration ended|Event cancelled/i) || [])[0];
  const evidence = closed || countdown || (text.match(/(?:Registrations?|Applications?) (?:are |is )?open|Apply with Devfolio|Apply now|Register now|Get tickets/i) || [])[0] || (listingEvidence && /\nOpen\n/.test(listingEvidence) ? "Open (on the source listing; detail verification required)" : null);
  const links = (page.links || []).filter(safeUrl), registration = links.find((x) => /apply|register|registration|tickets/i.test(new URL(x).pathname)) || url;
  const themes = [];
  for (const [label, pattern] of [["AI & ML", /\bAI\b|machine learning|artificial intelligence|generative/i], ["Web development", /web development|full.stack|software development/i], ["Web3", /blockchain|web3|ethereum/i], ["Hardware", /hardware|robotics|\bIoT\b/i], ["Cybersecurity", /cybersecurity|cyber security|\bCTF\b/i], ["Design", /\bdesign\b|UI\/UX/i], ["Open innovation", /open innovation|no restrictions/i]]) if (pattern.test(text)) themes.push(label);
  const description = clean2(page.description || "").slice(0, 320) || null;
  return { event_name: name, organiser: clean2(hosted) || null, type: /hackathon/i.test(text) ? "hackathon" : /workshop/i.test(text) ? "workshop" : /conference/i.test(text) ? "conference" : "event", description, start_date: dates.start, end_date: dates.end, registration_deadline: deadline, mode, venue: venue || null, region: venue || null, eligibility_text: clean2(eligibility), team_size: team ? `${team[1]} \u2013 ${team[2]}` : null, fee: clean2(costs) || null, prize_pool: clean2(prize) || null, themes, event_url: url, registration_url: registration, status: closed ? /cancelled/i.test(closed) ? "cancelled" : "closed" : evidence && !/detail verification required/.test(evidence) ? "open" : "unverified", registration_evidence: evidence, date_evidence: dates.evidence, constraints: { team_min: team ? +team[1] : null, team_max: team ? +team[2] : null, open_to_all: /^all$|open to all|open to everyone/i.test(eligibility), years: [], institutions: [], other_restrictions: eligibility === "Not stated" ? null : /women.only|invite.only|shortlist|\btrack\b/i.test(eligibility) ? eligibility : null }, extraction_method: "TinyFetch \xB7 published text", source_urls: [page.url, ...listingEvidence ? listingPages.filter((p) => p.text?.includes(name)).map((p) => p.url) : []] };
}
export {
  extractEvent
};
