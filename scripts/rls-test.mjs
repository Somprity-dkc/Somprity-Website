// Asserts that the anon key cannot see what it must not see.
// Run after any policy change:  node --env-file=.env.local scripts/rls-test.mjs
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !anonKey) throw new Error("Run with --env-file=.env.local");

const anon = createClient(url, anonKey, { auth: { persistSession: false } });
const admin = serviceKey ? createClient(url, serviceKey, { auth: { persistSession: false } }) : null;

let failures = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "pass" : "FAIL"}  ${name}${detail && !ok ? ` — ${detail}` : ""}`);
  if (!ok) failures++;
};

const SLUG = "rls-test-draft-do-not-publish";

if (admin) {
  await admin.from("incidents").delete().eq("slug", SLUG);
  const { error } = await admin.from("incidents").insert({
    slug: SLUG,
    title_bn: "আরএলএস পরীক্ষা",
    title_en: "RLS test",
    occurred_on: "2026-01-01",
    status: "draft",
  });
  if (error) throw new Error(`could not seed the draft: ${error.message}`);
}

// --- what anon MUST be able to do -------------------------------------------
{
  const { data } = await anon.from("incidents").select("id").eq("status", "published").limit(1);
  check("anon reads a published incident", (data?.length ?? 0) === 1);
}
{
  const { data } = await anon.from("districts").select("code").limit(1);
  check("anon reads districts", (data?.length ?? 0) === 1);
}
{
  const { error } = await anon.from("submissions").insert({
    kind: "tip",
    name: "RLS test",
    message: "ignore",
  });
  check("anon can post a tip", !error, error?.message);
}

// --- what anon MUST NOT be able to do ---------------------------------------
{
  const { data } = await anon.from("incidents").select("id").eq("slug", SLUG);
  check("anon cannot read a draft incident", (data?.length ?? 0) === 0);
}
{
  const { data } = await anon.from("submissions").select("id").limit(1);
  check("anon cannot read submissions", (data?.length ?? 0) === 0);
}
{
  const { data } = await anon.from("profiles").select("id").limit(1);
  check("anon cannot read profiles", (data?.length ?? 0) === 0);
}
{
  const { error } = await anon.from("incidents").insert({
    slug: "rls-test-anon-write",
    title_bn: "x",
    occurred_on: "2026-01-01",
  });
  check("anon cannot write an incident", Boolean(error));
}
{
  const { error } = await anon.from("incidents").update({ title_bn: "hacked" }).eq("slug", SLUG);
  const { data } = await (admin ?? anon).from("incidents").select("title_bn").eq("slug", SLUG).single();
  check("anon cannot edit an incident", Boolean(error) || data?.title_bn !== "hacked");
}
{
  const { data } = await anon.from("incident_sources").select("id, incidents!inner(status)").limit(200);
  const leaked = (data ?? []).filter((r) => r.incidents?.status !== "published");
  check("anon sees no source of an unpublished parent", leaked.length === 0);
}

if (admin) {
  await admin.from("incidents").delete().eq("slug", SLUG);
  await admin.from("submissions").delete().eq("name", "RLS test");
}

console.log(failures ? `\n${failures} check(s) failed.` : "\nAll checks passed.");
process.exit(failures ? 1 : 0);
