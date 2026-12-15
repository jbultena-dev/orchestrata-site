// orchestrata-inquiry: the inquiry form on orchestrata.io.
//
// Request  POST from the website, JSON or a plain form post:
//          { kind: "smb" | "hire" | "work" | "partner" | "support", interests: [...], name, email, phone?,
//            business_name, business_type?, business_needs?             (kind "smb")
//            partner_company, partner_type, clients_served?, partner_notes?  (kind "partner")
//            support_business, urgency, support_details                (kind "support", from /support/)
//            organization, org_type?, needs?, timeline?              (kind "hire")
//            skills, profile_url?, availability?, location?          (kind "work")
//            message?, website (honeypot, must be empty), started_at (ms) }
// Response JSON callers: 200 { ok: true } · 400 { error: "invalid", fields: [...] }
//                        429 { error: "rate_limited" } · 503 { error: "unavailable" }
//          Plain form posts: 303 back to the homepage (support requests: /support/),
//          ?inquiry=sent#inquiry-sent or ?inquiry=<error>#inquiry-failed
//
// Public (no user account), so deploy with --no-verify-jwt. Abuse limits: honeypot and
// fill-time check, at most 5 attempts per IP per hour and 100 overall, by salted IP hash.
// Nobody can read inquiries through the API; view them in the dashboard.
//
// Email notification is optional: set RESEND_API_KEY, INQUIRY_NOTIFY_TO (one or more
// addresses, comma separated) and INQUIRY_FROM (an address on a domain verified in Resend).
// Without them, inquiries are only stored.

import { createClient } from "npm:@supabase/supabase-js@2.119.0";
import { checkInquiry, clientIP, hashIP, notificationEmail, type Inquiry } from "./validate.ts";

const SITE = "https://orchestrata.io";
const ALLOWED_ORIGINS = new Set([SITE, "https://www.orchestrata.io"]);
const PER_IP_PER_HOUR = 5;
const GLOBAL_PER_HOUR = 100;

// The salt keeps the IP hashes unlinkable. INQUIRY_SALT (any long random string) wins if set;
// otherwise the project's service role key, which only the server knows, serves as the salt.
const SALT = (Deno.env.get("INQUIRY_SALT") ?? "").trim() ||
  `svc:${(Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "").trim()}`;
if (SALT.length < 16) console.error("No salt for IP hashes: set INQUIRY_SALT to a long random string.");

const RESEND_KEY = (Deno.env.get("RESEND_API_KEY") ?? "").trim();
const NOTIFY_TO = (Deno.env.get("INQUIRY_NOTIFY_TO") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
const FROM = (Deno.env.get("INQUIRY_FROM") ?? "").trim();
const EMAIL_ON = RESEND_KEY !== "" && NOTIFY_TO.length > 0 && FROM !== "";
console.log(`orchestrata-inquiry: email notifications ${EMAIL_ON ? "on" : "off"}`);

const supabase = createClient(
  Deno.env.get("SUPABASE_URL") ?? "",
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  { auth: { persistSession: false, autoRefreshToken: false } },
);

declare const EdgeRuntime: { waitUntil(p: Promise<unknown>): void } | undefined;

Deno.serve(async (req) => {
  const origin = req.headers.get("Origin");
  const cors: Record<string, string> = origin && ALLOWED_ORIGINS.has(origin)
    ? { "Access-Control-Allow-Origin": origin, "Vary": "Origin" }
    : {};

  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: { ...cors, "Access-Control-Allow-Methods": "POST", "Access-Control-Allow-Headers": "content-type", "Access-Control-Max-Age": "86400" },
    });
  }
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405, cors);
  // Browsers always send Origin on cross-site POSTs; other sites' pages can't use this form.
  if (origin && !ALLOWED_ORIGINS.has(origin)) return json({ error: "forbidden" }, 403, cors);

  const contentType = req.headers.get("Content-Type") ?? "";
  const isForm = contentType.includes("application/x-www-form-urlencoded");
  let fields: Record<string, unknown>;
  let backPath = "/";
  try {
    const raw = await req.text();
    if (raw.length > 16_384) return reply({ error: "invalid" }, 400);
    if (isForm) {
      const params = new URLSearchParams(raw);
      fields = Object.fromEntries(params);
      fields.interests = params.getAll("interests");
    } else {
      fields = JSON.parse(raw);
    }
    if (typeof fields !== "object" || fields === null || Array.isArray(fields)) throw new Error("not an object");
    if (fields.kind === "support") backPath = "/support/";
  } catch {
    return reply({ error: "invalid" }, 400);
  }

  // Rate limit first (by salted IP hash), so bots can't probe the validation for free.
  const ip = clientIP(req.headers);
  if (ip && SALT.length >= 16) {
    const { data: allowed, error } = await supabase.rpc("inquiry_attempt_allowed", {
      p_ip_hash: await hashIP(ip, SALT), p_per_ip: PER_IP_PER_HOUR, p_global: GLOBAL_PER_HOUR,
    });
    if (error) {
      console.error("inquiry rate limit failed:", error.message);
      return reply({ error: "unavailable" }, 503);
    }
    if (allowed === false) return reply({ error: "rate_limited" }, 429);
  } else if (!ip) {
    console.warn("inquiry: no client IP header; not rate limited per IP");
  }

  const verdict = checkInquiry(fields, Date.now());
  if (verdict.kind === "silently_drop") return reply({ ok: true }, 200);
  if (verdict.kind === "invalid") return reply({ error: "invalid", fields: verdict.fields }, 400);

  const q = verdict.inquiry;
  const { data, error } = await supabase.from("orchestrata_inquiries").insert({
    kind: q.kind, interests: q.interests, name: q.name, email: q.email, phone: q.phone,
    organization: q.organization, org_type: q.orgType, business_type: q.businessType, partner_type: q.partnerType,
    clients_served: q.clientsServed, urgency: q.urgency, needs: q.needs, timeline: q.timeline,
    skills: q.skills, profile_url: q.profileUrl, availability: q.availability, location: q.location,
    message: q.message,
  }).select("id").single();
  if (error || !data) {
    console.error("inquiry insert failed:", error?.code);
    return reply({ error: "unavailable" }, 503);
  }

  // The visitor doesn't wait on the email; a failed email never loses the inquiry.
  if (EMAIL_ON) {
    const sending = notify(data.id as number, q);
    if (typeof EdgeRuntime !== "undefined") EdgeRuntime.waitUntil(sending); else await sending;
  }
  return reply({ ok: true }, 200);

  /** JSON for scripts; a redirect back to the page for plain (no-JavaScript) form posts. */
  function reply(payload: { ok?: boolean; error?: string; fields?: string[] }, status: number): Response {
    if (!isForm) return json(payload, status, cors);
    const target = new URL(SITE + backPath);
    target.searchParams.set("inquiry", payload.ok ? "sent" : (payload.error ?? "unavailable"));
    // The page shows the matching message with CSS :target, so it works without JavaScript too.
    target.hash = payload.ok ? "inquiry-sent" : "inquiry-failed";
    return new Response(null, { status: 303, headers: { Location: target.toString() } });
  }
});

async function notify(id: number, q: Inquiry): Promise<void> {
  const { subject, text } = notificationEmail(id, q);
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: NOTIFY_TO, reply_to: q.email, subject, text }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error("inquiry email failed:", res.status);
      return;
    }
    await supabase.from("orchestrata_inquiries").update({ notified_at: new Date().toISOString() }).eq("id", id);
  } catch (e) {
    console.error("inquiry email failed:", e instanceof Error ? e.name : "error");
  }
}

function json(payload: unknown, status: number, headers: Record<string, string>): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...headers, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}
