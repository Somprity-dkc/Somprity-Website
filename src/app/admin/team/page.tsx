import { requireAdmin } from "@/lib/admin/session";
import { createAdminClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/shell";
import { EmptyRow, Table } from "@/components/admin/ui";
import {
  InviteMemberForm,
  RemoveMemberButton,
  ResendInviteButton,
} from "@/components/admin/team-form";
import type { Profile } from "@/lib/supabase/types";
import { removeMember, setRole } from "./actions";

// The admin is per-request and behind a login: it is never prerendered.
export const instant = false;

const ROLE_BN: Record<string, string> = { admin: "অ্যাডমিন", editor: "এডিটর" };

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("bn-BD", { day: "numeric", month: "long", year: "numeric" }).format(
    new Date(iso),
  );
}

export default async function TeamPage() {
  const me = await requireAdmin();

  // Emails and sign-in state live in auth.users, roles in profiles, and nothing
  // joins the two in SQL from here — so both are read and matched by id.
  const admin = createAdminClient();
  const [{ data: profileRows }, { data: authList }] = await Promise.all([
    admin.from("profiles").select("id, full_name, role, created_at, is_protected").order("created_at"),
    admin.auth.admin.listUsers({ perPage: 200 }),
  ]);

  const accounts = new Map(
    authList?.users.map((u) => [u.id, { email: u.email ?? "", signedInAt: u.last_sign_in_at }]) ?? [],
  );
  const rows = (profileRows ?? []) as Profile[];

  return (
    <AdminShell profile={me} current="/admin/team" title="টিম">
      <div className="mb-8 max-w-3xl">
        <InviteMemberForm />
      </div>

      <Table head={["নাম", "ইমেইল", "ভূমিকা", "যোগ দিয়েছেন", "অবস্থা", ""]}>
        {rows.length === 0 ? (
          <EmptyRow>কেউ নেই।</EmptyRow>
        ) : (
          rows.map((row) => {
            const self = row.id === me.id;
            const account = accounts.get(row.id);
            const email = account?.email ?? "";
            const joined = Boolean(account?.signedInAt);
            // The owner account is frozen in the database too; the UI only
            // agrees with it, so nothing here is the sole line of defence.
            const locked = self || row.is_protected;

            return (
              <tr key={row.id} className="border-b border-rule align-top last:border-0">
                <td className="px-4 py-3">
                  {row.full_name}
                  {self ? <span className="ml-2 text-[0.8rem] text-navy-soft">(আপনি)</span> : null}
                  {row.is_protected && !self ? (
                    <span className="ml-2 text-[0.8rem] text-navy-soft">(মালিক)</span>
                  ) : null}
                </td>

                <td className="px-4 py-3 text-navy-soft">{email || "—"}</td>

                <td className="px-4 py-3">
                  {locked ? (
                    <span>{ROLE_BN[row.role]}</span>
                  ) : (
                    <form action={setRole} className="flex gap-2">
                      <input type="hidden" name="id" value={row.id} />
                      <select
                        name="role"
                        defaultValue={row.role}
                        className="border border-rule bg-paper px-2 py-1 text-[0.88rem]"
                      >
                        <option value="editor">এডিটর</option>
                        <option value="admin">অ্যাডমিন</option>
                      </select>
                      <button type="submit" className="text-[0.85rem] underline underline-offset-2">
                        সেভ
                      </button>
                    </form>
                  )}
                </td>

                <td className="px-4 py-3 text-navy-soft">{formatDate(row.created_at)}</td>

                <td className="px-4 py-3">
                  {joined ? (
                    <span className="text-[0.85rem] text-navy-soft">যুক্ত</span>
                  ) : (
                    <span className="text-[0.85rem] text-orange">আমন্ত্রণ পাঠানো</span>
                  )}
                  <div className="mt-1">
                    <ResendInviteButton email={email} />
                  </div>
                </td>

                <td className="px-4 py-3 text-right">
                  {locked ? null : (
                    <form action={removeMember}>
                      <input type="hidden" name="id" value={row.id} />
                      <RemoveMemberButton name={row.full_name} />
                    </form>
                  )}
                </td>
              </tr>
            );
          })
        )}
      </Table>

      <p className="mt-5 max-w-2xl text-[0.88rem] leading-relaxed text-navy-soft">
        আমন্ত্রণের লিংক ইমেইলে যায় এবং সদস্য নিজেই পাসওয়ার্ড ঠিক করেন — কারও পাসওয়ার্ড এখানে দেখা যায় না।
        লিংক না পৌঁছালে “লিংক পাঠান” চাপুন।
      </p>
    </AdminShell>
  );
}
