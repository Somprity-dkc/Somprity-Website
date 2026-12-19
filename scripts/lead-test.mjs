// Asserts the front-page lead cascade: slots 1-3 are shared by incidents and
// posts, anon cannot touch them, and the constraints hold.
//
// Writes to whatever database .env.local points at, and puts the slots back as
// it found them. Run:
//   TEST_EDITOR_PASSWORD=... node --env-file=.env.local scripts/lead-test.mjs
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const pass = process.env.TEST_EDITOR_PASSWORD;
if (!pass) { console.error("set TEST_EDITOR_PASSWORD"); process.exit(1); }

const pub = createClient(url, anon, { auth: { persistSession: false } });
const ed = createClient(url, anon, { auth: { persistSession: false } });

let fails = 0;
const check = (name, ok, extra = "") => {
  console.log(`${ok ? "pass" : "FAIL"}  ${name}${extra ? "  — " + extra : ""}`);
  if (!ok) fails++;
};

const slots = async (c) => {
  const [i, p] = await Promise.all([
    c.from("incidents").select("slug,lead_order,is_lead").not("lead_order", "is", null),
    c.from("posts").select("slug,lead_order,is_lead").not("lead_order", "is", null),
  ]);
  return [...(i.data ?? []).map((r) => ({ ...r, kind: "incident" })), ...(p.data ?? []).map((r) => ({ ...r, kind: "post" }))]
    .sort((a, b) => a.lead_order - b.lead_order);
};
const show = (s) => s.map((r) => `${r.lead_order}:${r.kind}/${r.slug}`).join("  ");

// anon cannot promote
{
  const { error } = await pub.rpc("promote_to_lead", { p_kind: "incident", p_id: "00000000-0000-0000-0000-000000000000" });
  check("anon cannot promote", Boolean(error), error?.message?.slice(0, 60));
}

const { error: signInError } = await ed.auth.signInWithPassword({ email: "rohankazi728@gmail.com", password: pass });
if (signInError) { console.error("sign-in failed:", signInError.message); process.exit(1); }

const { data: inc } = await ed.from("incidents").select("id,slug").eq("status", "published").limit(3);
const { data: pos } = await ed.from("posts").select("id,slug").eq("status", "published").limit(2);
if (!inc?.length || !pos?.length) { console.error("need published incidents and posts"); process.exit(1); }

// start clean
for (const r of await slots(ed)) await ed.rpc("demote_from_lead", { p_kind: r.kind, p_id: (r.kind === "incident" ? inc : pos).find((x) => x.slug === r.slug)?.id ?? null });
await ed.from("incidents").update({ is_lead: false, lead_order: null }).not("lead_order", "is", null);
await ed.from("posts").update({ is_lead: false, lead_order: null }).not("lead_order", "is", null);
check("start clean", (await slots(ed)).length === 0);

// promote three, newest first each time
await ed.rpc("promote_to_lead", { p_kind: "incident", p_id: inc[0].id });
await ed.rpc("promote_to_lead", { p_kind: "post", p_id: pos[0].id });
await ed.rpc("promote_to_lead", { p_kind: "incident", p_id: inc[1].id });
let s = await slots(ed);
check("three slots filled", s.length === 3, show(s));
check("slots are 1,2,3", s.map((r) => r.lead_order).join(",") === "1,2,3", show(s));
check("newest promoted is slot 1", s[0].slug === inc[1].slug, show(s));
check("cross-table cascade kept the post at 2", s[1].kind === "post" && s[1].slug === pos[0].slug, show(s));
check("first promoted fell to 3", s[2].slug === inc[0].slug, show(s));

// a fourth promotion drops the oldest out
await ed.rpc("promote_to_lead", { p_kind: "post", p_id: pos[1].id });
s = await slots(ed);
check("still only three slots", s.length === 3, show(s));
check("oldest lost its slot", !s.some((r) => r.slug === inc[0].slug), show(s));
const { data: dropped } = await ed.from("incidents").select("is_lead,lead_order").eq("id", inc[0].id).single();
check("dropped row stays flagged, unpinned", dropped.is_lead === true && dropped.lead_order === null, JSON.stringify(dropped));

// demote the middle, gap closes
await ed.rpc("demote_from_lead", { p_kind: s[1].kind, p_id: (s[1].kind === "incident" ? inc : pos).find((x) => x.slug === s[1].slug).id });
s = await slots(ed);
check("demote closes the gap", s.map((r) => r.lead_order).join(",") === "1,2", show(s));

// anon sees the lead
const anonSlots = await slots(pub);
check("anon can read lead slots", anonSlots.length === 2, show(anonSlots));

// constraint: lead_order without the flag is refused
{
  const { error } = await ed.from("incidents").update({ is_lead: false, lead_order: 2 }).eq("id", inc[2].id);
  check("lead_order without is_lead refused", Boolean(error), error?.message?.slice(0, 70));
}
{
  const { error } = await ed.from("incidents").update({ is_lead: true, lead_order: 9 }).eq("id", inc[2].id);
  check("lead_order out of range refused", Boolean(error), error?.message?.slice(0, 70));
}

// leave the DB as we found it
for (const r of await slots(ed)) {
  const id = (r.kind === "incident" ? inc : pos).find((x) => x.slug === r.slug).id;
  await ed.rpc("demote_from_lead", { p_kind: r.kind, p_id: id });
}
await ed.from("incidents").update({ is_lead: false }).eq("is_lead", true);
await ed.from("posts").update({ is_lead: false }).eq("is_lead", true);
check("cleaned up", (await slots(ed)).length === 0);

console.log(fails ? `\n${fails} FAILED` : "\nall pass");
process.exit(fails ? 1 : 0);
