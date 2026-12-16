// Pure checks for an orchestrata.io inquiry. No I/O.

export type Kind = "hire" | "work" | "smb" | "partner" | "support";

export interface Inquiry {
  kind: Kind;
  interests: string[];
  name: string;
  email: string;
  phone: string | null;
  organization: string | null;
  orgType: string | null;
  businessType: string | null;
  partnerType: string | null;
  clientsServed: string | null;
  urgency: string | null;
  needs: string | null;
  timeline: string | null;
  skills: string | null;
  profileUrl: string | null;
  availability: string | null;
  location: string | null;
  message: string | null;
}

export type Field =
  | "kind" | "interests" | "name" | "email" | "phone" | "organization" | "org_type" | "needs"
  | "timeline" | "skills" | "profile_url" | "availability" | "location" | "message"
  | "business_name" | "business_type" | "business_needs"
  | "partner_company" | "partner_type" | "clients_served" | "partner_notes"
  | "support_business" | "urgency" | "support_details";

export type Verdict =
  | { kind: "accept"; inquiry: Inquiry }
  /** A bot filled the hidden field or submitted inhumanly fast: answer "ok" and store nothing. */
  | { kind: "silently_drop" }
  | { kind: "invalid"; fields: Field[] };

/** Forms sent faster than this after the page loaded are treated as bots. */
export const MIN_FILL_MS = 3_000;

/**
 * What each path can ask about. Small businesses pick a service (automation, monthly spend,
 * AI search, setup and support; older forms sent Advertiz.ai apps or a custom build); partners
 * pick how they want to work; support requests pick the app or area.
 */
const INTERESTS: Record<Kind, string[]> = {
  smb: ["automate", "spend", "search", "support", "messages", "bookings", "reviews", "social", "store", "payments", "custom"],
  hire: ["consulting", "custom", "workflows", "staffing"],
  work: ["consulting", "staffing"],
  partner: ["refer", "resell", "implement"],
  support: ["messages", "bookings", "reviews", "social", "store", "account"],
};
const KINDS = Object.keys(INTERESTS) as Kind[];
const ALL_INTERESTS = [...new Set(Object.values(INTERESTS).flat())];
const BUSINESS_TYPES = ["salon_spa", "nails_lash", "barber", "fitness", "restaurant", "retail", "other"];
const ORG_TYPES = ["business", "ca_public", "public", "nonprofit"];
const TIMELINES = ["now", "1_3_months", "3_plus_months", "exploring"];
const AVAILABILITY = ["now", "30_days", "later"];
const PARTNER_TYPES = ["processor", "consultant", "it_msp", "other"];
const CLIENTS_SERVED = ["1_10", "11_50", "51_200", "200_plus"];
const URGENCY = ["blocking", "soon", "question"];

// Practical address check: one @, no spaces, a dotted domain with a 2+ letter TLD.
const EMAIL = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*\.[a-z]{2,24}$/;
// Digits, spaces and + ( ) . - with an optional extension: "(310) 555-0100 x12".
const PHONE = /^[+()0-9.\-\s]{7,30}(?:\s*(?:x|ext\.?)\s*\d{1,6})?$/i;

export function checkInquiry(fields: Record<string, unknown>, nowMs: number): Verdict {
  const raw = (key: string) => (typeof fields[key] === "string" ? (fields[key] as string) : "");
  /** One line: control characters out, runs of whitespace collapsed. */
  const line = (key: string) => raw(key).replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim();
  /** Several lines: keep line breaks, drop other control characters, at most two blank lines. */
  const block = (key: string) =>
    raw(key).replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "").replace(/\n{3,}/g, "\n\n").trim();
  const oneOf = (key: string, allowed: string[]) => {
    const v = line(key);
    return v === "" ? null : allowed.includes(v) ? v : undefined;
  };

  // Honeypot: invisible to people, irresistible to form-filling bots.
  if (line("website") !== "") return { kind: "silently_drop" };
  const started = Number(line("started_at"));
  if (Number.isFinite(started) && started > 0 && nowMs - started < MIN_FILL_MS) return { kind: "silently_drop" };

  const bad: Field[] = [];

  const kind = line("kind");
  const kindOk = (KINDS as string[]).includes(kind);
  if (!kindOk) bad.push("kind");

  // A plain form post (no JavaScript) shows every option, so keep only the ones that fit the path.
  const rawInterests = Array.isArray(fields.interests) ? fields.interests : [fields.interests];
  const allowed = kindOk ? INTERESTS[kind as Kind] : ALL_INTERESTS;
  const interests = [...new Set(rawInterests.filter((v): v is string => typeof v === "string").map((v) => v.trim()))]
    .filter((v) => allowed.includes(v));
  if (interests.length === 0) bad.push("interests");

  const name = line("name");
  if (name.length < 1 || name.length > 120) bad.push("name");

  const email = line("email").toLowerCase();
  if (email.length < 6 || email.length > 254 || !EMAIL.test(email) || email.includes("..")) bad.push("email");

  const phone = line("phone");
  if (phone !== "" && (!PHONE.test(phone) || phone.replace(/\D/g, "").length < 7)) bad.push("phone");

  const message = block("message");
  if (message.length > 4_000) bad.push("message");

  // Each path keeps only its own fields; anything sent for the other path is ignored.
  let organization: string | null = null, orgType: string | null = null, needs: string | null = null;
  let businessType: string | null = null, partnerType: string | null = null;
  let clientsServed: string | null = null, urgency: string | null = null;
  let timeline: string | null = null, skills: string | null = null, profileUrl: string | null = null;
  let availability: string | null = null, location: string | null = null;

  if (kind === "smb") {
    organization = line("business_name");
    if (organization.length < 1 || organization.length > 160) bad.push("business_name");
    const bt = oneOf("business_type", BUSINESS_TYPES);
    if (bt === undefined) bad.push("business_type"); else businessType = bt;
    needs = block("business_needs") || null;
    if (needs && needs.length > 1_000) bad.push("business_needs");
  } else if (kind === "hire") {
    organization = line("organization");
    if (organization.length < 1 || organization.length > 160) bad.push("organization");
    const ot = oneOf("org_type", ORG_TYPES);
    if (ot === undefined) bad.push("org_type"); else orgType = ot;
    needs = block("needs") || null;
    if (needs && needs.length > 1_000) bad.push("needs");
    const tl = oneOf("timeline", TIMELINES);
    if (tl === undefined) bad.push("timeline"); else timeline = tl;
  } else if (kind === "work") {
    skills = block("skills");
    if (skills.length < 1 || skills.length > 1_000) bad.push("skills");
    const url = normalizeUrl(line("profile_url"));
    if (url === undefined) bad.push("profile_url"); else profileUrl = url;
    const av = oneOf("availability", AVAILABILITY);
    if (av === undefined) bad.push("availability"); else availability = av;
    location = line("location") || null;
    if (location && location.length > 120) bad.push("location");
  } else if (kind === "partner") {
    organization = line("partner_company");
    if (organization.length < 1 || organization.length > 160) bad.push("partner_company");
    const pt = oneOf("partner_type", PARTNER_TYPES);
    if (pt === undefined || pt === null) bad.push("partner_type"); else partnerType = pt;
    const cs = oneOf("clients_served", CLIENTS_SERVED);
    if (cs === undefined) bad.push("clients_served"); else clientsServed = cs;
    needs = block("partner_notes") || null;
    if (needs && needs.length > 1_000) bad.push("partner_notes");
  } else if (kind === "support") {
    organization = line("support_business");
    if (organization.length < 1 || organization.length > 160) bad.push("support_business");
    const ur = oneOf("urgency", URGENCY);
    if (ur === undefined || ur === null) bad.push("urgency"); else urgency = ur;
    needs = block("support_details");
    if (needs.length < 1 || needs.length > 1_000) bad.push("support_details");
  }

  if (bad.length) return { kind: "invalid", fields: bad };
  return {
    kind: "accept",
    inquiry: {
      kind: kind as Kind, interests, name, email, phone: phone || null, organization, orgType, businessType,
      partnerType, clientsServed, urgency, needs, timeline,
      skills, profileUrl, availability, location, message: message || null,
    },
  };
}

/** "linkedin.com/in/x" → "https://linkedin.com/in/x". Empty → null. Not a web address → undefined. */
export function normalizeUrl(value: string): string | null | undefined {
  if (value === "") return null;
  const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  if (withScheme.length > 300) return undefined;
  try {
    const u = new URL(withScheme);
    if ((u.protocol !== "https:" && u.protocol !== "http:") || !u.hostname.includes(".") || u.username || u.password) return undefined;
    return u.toString();
  } catch {
    return undefined;
  }
}

/** The caller's address from the edge headers, or null. */
export function clientIP(headers: Headers): string | null {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return headers.get("cf-connecting-ip") ?? (forwarded || null) ?? headers.get("x-real-ip");
}

/** Salted SHA-256 of the IP, hex: rate limiting never stores the address itself. */
export async function hashIP(ip: string, salt: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${salt}:${ip}`));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

const LABELS: Record<string, Record<string, string>> = {
  interests: {
    consulting: "AI consulting", staffing: "Staff augmentation", workflows: "Workflow automation",
    messages: "Messages", bookings: "Bookings", reviews: "Reviews", social: "Social posts", store: "Store assistant", payments: "Payments",
    custom: "Custom build on Advertiz.ai", refer: "Refer clients", resell: "Resell", implement: "Set up and support clients",
    account: "Account or billing",
    automate: "Automate a process", spend: "Cut monthly spend", search: "Get found in AI search", support: "Setup, training and support",
  },
  partner_type: { processor: "Payment processing or merchant services", consultant: "Consultant or agency", it_msp: "IT or managed services", other: "Other" },
  clients_served: { "1_10": "1 to 10", "11_50": "11 to 50", "51_200": "51 to 200", "200_plus": "More than 200" },
  urgency: { blocking: "Customers are affected", soon: "Needs a fix soon", question: "Just a question" },
  business_type: {
    salon_spa: "Salon, spa or massage", nails_lash: "Nails, lash or brow", barber: "Barbershop", fitness: "Fitness or yoga studio",
    restaurant: "Restaurant or café", retail: "Retail shop", other: "Other",
  },
  org_type: { business: "Business", ca_public: "California public agency", public: "Other public sector", nonprofit: "Nonprofit" },
  timeline: { now: "As soon as possible", "1_3_months": "In 1 to 3 months", "3_plus_months": "3 months or more", exploring: "Just exploring" },
  availability: { now: "Now", "30_days": "Within 30 days", later: "Later" },
};

/** Plain-text notification email for a stored inquiry. */
export function notificationEmail(id: number, q: Inquiry): { subject: string; text: string } {
  const want = q.interests.map((i) => LABELS.interests[i] ?? i).join(", ");
  const subject = q.kind === "support"
    ? `Support${q.urgency === "blocking" ? " (customers affected)" : ""}: ${q.organization}, ${want}`
    : q.kind === "partner"
    ? `New partner request: ${q.name}, ${q.organization} (${q.partnerType ? LABELS.partner_type[q.partnerType] : want})`
    : q.kind === "smb"
    ? `New small business: ${q.name}, ${q.organization} (${want})`
    : q.kind === "hire"
    ? `New inquiry: ${q.name}, ${q.organization} (${want})`
    : `New candidate: ${q.name} (${want})`;
  const rows: [string, string | null][] = [
    [q.kind === "support" ? "About" : q.kind === "partner" ? "Wants to" : "Looking for",
      q.kind === "smb" || q.kind === "support" || q.kind === "partner" ? want : q.kind === "hire" ? `${want} for their organization` : `${want} work`],
    ["Name", q.name],
    ["Email", q.email],
    ["Phone", q.phone],
    ...(q.kind === "support"
      ? [
        ["Business", q.organization],
        ["Urgency", q.urgency ? LABELS.urgency[q.urgency] : null],
        ["What's happening", q.needs],
      ] as [string, string | null][]
      : q.kind === "partner"
      ? [
        ["Company", q.organization],
        ["Partner type", q.partnerType ? LABELS.partner_type[q.partnerType] : null],
        ["Small business clients", q.clientsServed ? LABELS.clients_served[q.clientsServed] : null],
        ["About their business", q.needs],
      ] as [string, string | null][]
      : q.kind === "smb"
      ? [
        ["Business", q.organization],
        ["Type", q.businessType ? LABELS.business_type[q.businessType] : null],
        ["What would help most", q.needs],
      ] as [string, string | null][]
      : q.kind === "hire"
      ? [
        ["Organization", q.organization],
        ["Type", q.orgType ? LABELS.org_type[q.orgType] : null],
        ["Timeline", q.timeline ? LABELS.timeline[q.timeline] : null],
        ["What they need", q.needs],
      ] as [string, string | null][]
      : [
        ["Role and skills", q.skills],
        ["Profile", q.profileUrl],
        ["Available", q.availability ? LABELS.availability[q.availability] : null],
        ["Location", q.location],
      ] as [string, string | null][]),
    ["Message", q.message],
  ];
  const text = rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n") +
    `\n\nReply to this email to answer ${q.name} directly. Inquiry #${id}.`;
  return { subject, text };
}
