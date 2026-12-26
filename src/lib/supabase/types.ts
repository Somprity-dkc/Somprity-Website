// Row shapes, hand-written to match supabase/migrations/0001_schema.sql.
// Keep in step with the migrations; there is no codegen step in this project.

export type Status = "draft" | "published";
export type Role = "admin" | "editor";
export type Verification = "awaiting" | "verified" | "false" | "misleading";
export type Verdict = "true" | "false" | "misleading" | "unverified" | "context";
export type SourceKind = "news" | "social" | "archive" | "interview" | "official" | "reverse";
export type Platform = "facebook" | "youtube" | "tiktok" | "whatsapp";
export type PostType = "blog" | "article" | "guide" | "opinion" | "video";

export type Profile = {
  id: string;
  full_name: string;
  role: Role;
  /** The owner account: triggers in the database refuse to delete or demote it. */
  is_protected?: boolean;
  created_at: string;
};

export type District = {
  code: string;
  division_code: string;
  name_bn: string;
  name_en: string;
  centroid_x: number;
  centroid_y: number;
};

export type SourceRow = {
  id: string;
  kind: SourceKind;
  title_bn: string;
  title_en: string;
  url: string | null;
  publisher: string | null;
  accessed_on: string | null;
  sort: number;
};

export type IncidentRow = {
  id: string;
  slug: string;
  title_bn: string;
  title_en: string;
  summary_bn: string;
  summary_en: string;
  body_bn: unknown[];
  body_en: unknown[];
  district_code: string | null;
  occurred_on: string;
  date_precision: "day" | "month";
  verification: Verification;
  kind: "incident" | "harmony";
  is_sample: boolean;
  /** Row id in the incident tracker sheet; null for anything written here. */
  ref: string | null;
  categories: string[];
  /** Null means not established, which is not the same as zero. */
  fatalities: number | null;
  injured: number | null;
  arrested: number | null;
  cover_image: string | null;
  status: Status;
  published_at: string | null;
  /** Front-page lead: slot 1-3 when pinned, null when only a candidate. */
  is_lead: boolean;
  lead_order: number | null;
  created_at: string;
  updated_at: string;
};

export type IncidentWithSources = IncidentRow & { incident_sources: SourceRow[] };

export type FactCheckRow = {
  id: string;
  slug: string;
  claim_bn: string;
  claim_en: string;
  verdict: Verdict;
  finding_bn: string;
  finding_en: string;
  context_bn: unknown[];
  context_en: unknown[];
  perspectives: { faith: string; text_bn: string; text_en: string }[];
  platform: Platform | null;
  occurred_on: string | null;
  tags: string[];
  cover_image: string | null;
  status: Status;
  published_at: string | null;
  /** Front-page slot: 1-4 when pinned, null when only a candidate. */
  is_lead: boolean;
  lead_order: number | null;
  created_at: string;
  updated_at: string;
};

export type FactCheckWithSources = FactCheckRow & { fact_check_sources: SourceRow[] };

export type PostRow = {
  id: string;
  slug: string;
  type: PostType;
  title_bn: string;
  title_en: string;
  excerpt_bn: string;
  excerpt_en: string;
  body_bn: unknown[];
  body_en: unknown[];
  body_html_bn: string | null;
  body_html_en: string | null;
  cover_image: string | null;
  author_name: string | null;
  author_role_bn: string | null;
  author_role_en: string | null;
  read_minutes: number | null;
  video_url: string | null;
  video_platform: Platform | null;
  video_seconds: number | null;
  tags: string[];
  status: Status;
  published_at: string | null;
  /** Front-page lead: slot 1-3 when pinned, null when only a candidate. */
  is_lead: boolean;
  lead_order: number | null;
  created_at: string;
  updated_at: string;
};

export type Submission = {
  id: string;
  kind: "tip" | "volunteer" | "reel" | "contact";
  name: string;
  email: string | null;
  phone: string | null;
  district_code: string | null;
  message: string;
  url: string | null;
  handled: boolean;
  created_at: string;
};
