// Asserts the front-page slot rules: four slots shared by incidents, posts and
// fact-checks, anon locked out, and arrange_lead writing a whole page at once.
//
// Writes to whatever database .env.local points at, and puts the slots back as
// it found them. Run:
//   TEST_EDITOR_EMAIL=... TEST_EDITOR_PASSWORD=... node --env-file=.env.local scripts/lead-test.mjs
//
// The account is read from the environment, never written here: this repo is
// public, and a committed address names the admin account to anyone reading.
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const email = process.env.TEST_EDITOR_EMAIL;
const pass = process.env.TEST_EDITOR_PASSWORD;
if (!email || !pass) { console.error("set TEST_EDITOR_EMAIL and TEST_EDITOR_PASSWORD"); process.exit(1); }

const pub = createClient(url, anon, { auth: { persistSession: false } });
const ed = createClient(url, anon, { auth: { persistSession: false } });

let fails = 0;
const check = (name, ok, extra = "") => {
  console.log(`${ok ? "pass" : "FAIL"}  ${name}${extra ? "  — " + extra : ""}`);
  if (!ok) fails++;
};

const TABLE = { incident: "incidents", post: "posts", fact_check: "fact_checks" };

async function slots(c) {
  const out = [];
  for (const [kind, table] of Object.entries(TABLE)) {
    const { data } = await c.from(table).select("id,slug,lead_order").not("lead_order", "is", null);
    for (const r of data ?? []) out.push({ kind, ...r });
  }
  return out.sort((a, b) => a.lead_order - b.lead_order);
}
const show = (s) => s.map((r) => `${r.lead_order}:${r.kind}/${r.slug}`).join("  ");

const clearAll = async () => {
  for (const r of await slots(ed)) await ed.rpc("demote_from_lead", { p_kind: r.kind, p_id: r.id });
  for (const t of Object.values(TABLE)) await ed.from(t).update({ is_lead: false }).eq("is_lead", true);
};

// anon
for (const fn of ["promote_to_lead", "demote_from_lead"]) {
  const { error } = await pub.rpc(fn, { p_kind: "incident", p_id: "00000000-0000-0000-0000-000000000000" });
  check(`anon cannot ${fn}`, Boolean(error), error?.message?.slice(0, 48));
}
{
  const { error } = await pub.rpc("arrange_lead", { p_items: [] });
  check("anon cannot arrange_lead", Boolean(error), error?.message?.slice(0, 48));
}

const { error: signInError } = await ed.auth.signInWithPassword({ email, password: pass });
if (signInError) { console.error("sign-in failed:", signInError.message); process.exit(1); }

const pick = async (table, n) =>
  (await ed.from(table).select("id,slug").eq("status", "published").limit(n)).data ?? [];
const inc = await pick("incidents", 2);
const pos = await pick("posts", 2);
const fcs = await pick("fact_checks", 2);
if (inc.length < 2 || pos.length < 2 || fcs.length < 2) { console.error("need two published rows per table"); process.exit(1); }

await clearAll();
check("start clean", (await slots(ed)).length === 0);

// arrange_lead writes a whole front page, mixing all three tables
const page = [
  { kind: "incident", id: inc[0].id },
  { kind: "fact_check", id: fcs[0].id },
  { kind: "post", id: pos[0].id },
  { kind: "incident", id: inc[1].id },
];
{
  const { error } = await ed.rpc("arrange_lead", { p_items: page });
  check("arrange_lead accepts four mixed rows", !error, error?.message?.slice(0, 70));
}
let s = await slots(ed);
check("four slots, numbered 1-4", s.map((r) => r.lead_order).join(",") === "1,2,3,4", show(s));
check("order matches what was sent", s.map((r) => r.kind).join(",") === "incident,fact_check,post,incident", show(s));

// reordering is one call and never leaves two rows in a slot
{
  const flipped = [...page].reverse();
  await ed.rpc("arrange_lead", { p_items: flipped });
  s = await slots(ed);
  check("reorder puts them back in the new order", s.map((r) => r.id).join(",") === flipped.map((r) => r.id).join(","), show(s));
}

// refusals
for (const [name, items] of [
  ["five slots", [...page, { kind: "post", id: pos[1].id }]],
  ["unknown kind", [{ kind: "campaign", id: inc[0].id }]],
  ["the same row twice", [{ kind: "incident", id: inc[0].id }, { kind: "incident", id: inc[0].id }]],
]) {
  const { error } = await ed.rpc("arrange_lead", { p_items: items });
  check(`arrange_lead refuses ${name}`, Boolean(error), error?.message?.slice(0, 60));
}

// promote still cascades, now over four
await ed.rpc("arrange_lead", { p_items: page });
await ed.rpc("promote_to_lead", { p_kind: "fact_check", p_id: fcs[1].id });
s = await slots(ed);
check("promote takes slot 1", s[0].kind === "fact_check" && s[0].id === fcs[1].id, show(s));
check("still four slots", s.length === 4 && s.map((r) => r.lead_order).join(",") === "1,2,3,4", show(s));
check("the old slot 4 dropped out", !s.some((r) => r.id === inc[1].id), show(s));

// demote closes the gap
await ed.rpc("demote_from_lead", { p_kind: s[1].kind, p_id: s[1].id });
s = await slots(ed);
check("demote closes the gap", s.map((r) => r.lead_order).join(",") === "1,2,3", show(s));

// anon reads what is published
check("anon can read the slots", (await slots(pub)).length === 3);

// constraints
{
  const { error } = await ed.from("fact_checks").update({ is_lead: true, lead_order: 9 }).eq("id", fcs[0].id);
  check("slot out of range refused", Boolean(error), error?.message?.slice(0, 58));
}
{
  const { error } = await ed.from("fact_checks").update({ is_lead: false, lead_order: 2 }).eq("id", fcs[0].id);
  check("slot without the flag refused", Boolean(error), error?.message?.slice(0, 58));
}

await clearAll();
check("cleaned up", (await slots(ed)).length === 0);

console.log(fails ? `\n${fails} FAILED` : "\nall pass");
process.exit(fails ? 1 : 0);
