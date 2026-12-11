import type { Database } from "@/integrations/supabase/types";
type Row<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Row"];
export type Paper = Row<"papers">;
export type Question = Row<"questions">;
export type Approval = Row<"approvals">;
export type Workspace = {
  institutions: Row<"institutions">[];
  roles: Row<"user_roles">[];
  questions: Question[];
  papers: Paper[];
  approvals: Approval[];
  trustees: Row<"paper_trustees">[];
  activity: Row<"audit_logs">[];
  registration: Row<"access_requests"> | null;
  userId: string;
  email: string;
};
export function approvalCount(paper: Pick<Paper, "id" | "version">, approvals: Approval[]) {
  return approvals.filter(
    (a) => a.paper_id === paper.id && a.version === paper.version && a.decision === "approve",
  ).length;
}
export function canSchedule(
  paper: Pick<Paper, "id" | "version">,
  approvals: Approval[],
  trustees: { paper_id: string; user_id: string }[],
) {
  return (
    new Set(trustees.filter((t) => t.paper_id === paper.id).map((t) => t.user_id)).size === 5 &&
    approvalCount(paper, approvals) >= 3
  );
}
export function paperStatus(paper: Paper, approvals: Approval[], now: number) {
  if (paper.scheduled_at && canDate(paper.scheduled_at) <= now) return "Released";
  if (paper.scheduled_at) return "Scheduled";
  if (approvalCount(paper, approvals) >= 3) return "Approved";
  return "In review";
}
function canDate(value: string) {
  return new Date(value).getTime();
}
export function paperSize(topics = 10, perTopic = 9) {
  return topics * perTopic;
}
/** Use saved subject names from the institution that will own the new paper. */
export function paperSubjects(questions: Pick<Question, "institution_id" | "subject">[], institution: string) {
  return [...new Set(questions.filter((q) => q.institution_id === institution).map((q) => q.subject))]
    .sort((a, b) => a.localeCompare(b));
}
export const sections = [
  { id: "dashboard", label: "Overview" },
  { id: "questions", label: "Question bank" },
  { id: "papers", label: "Examination papers" },
  { id: "approvals", label: "Trustee approvals" },
  { id: "centres", label: "Exam centres" },
  { id: "verification", label: "Paper verification" },
  { id: "investigations", label: "Leak investigations" },
  { id: "audit", label: "Audit logs" },
  { id: "team", label: "Users & roles" },
  { id: "settings", label: "Settings" },
] as const;
type SectionId = (typeof sections)[number]["id"];
const roleSections: Record<string, SectionId[]> = {
  question_setter: ["questions"],
  trustee: ["approvals"],
  centre: ["centres"],
  investigator: ["investigations", "audit"],
};
/** Menu items the signed-in person needs for their roles; administrators and the sample see all. */
export function visibleSections(
  data: Pick<Workspace, "roles" | "userId">,
  demo: boolean,
): (typeof sections)[number][] {
  const mine = data.roles.filter((r) => r.user_id === data.userId).map((r) => r.role as string);
  if (demo || mine.some((r) => r === "super_admin" || r === "institution_admin")) return [...sections];
  const allowed = new Set<SectionId>(["dashboard", "verification", "settings"]);
  for (const r of mine) for (const id of roleSections[r] ?? []) allowed.add(id);
  return sections.filter((s) => allowed.has(s.id));
}
export function meta(title: string) {
  const description =
    "Secure examination paper management. Create, approve, distribute and verify examination papers with Ghost Paper.";
  return {
    meta: [
      { title: `${title} · Ghost Paper` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} · Ghost Paper` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  };
}

export function hashesMatch(actual: string, expected: string) {
  return actual.toLowerCase() === expected.trim().toLowerCase();
}

export type PaperItem = { body: string; topic: string; marks: number };
export function paperItems(content: unknown): PaperItem[] {
  if (!Array.isArray(content)) return [];
  return content.map((q) => {
    const o = (q && typeof q === "object" ? q : {}) as Record<string, unknown>;
    return { body: String(o["body"] ?? ""), topic: String(o["topic"] ?? ""), marks: Number(o["marks"] ?? 1) };
  });
}
/** The exact text of a paper's official copy; its SHA-256 is the reference fingerprint. */
export function officialPaperText(
  paper: { id: string; title: string; subject: string; version: number },
  content: unknown,
) {
  const lines = paperItems(content).map((q, i) => `${i + 1}. ${q.body} [${q.topic} · ${q.marks} marks]`);
  // Header text stays "EXAMGUARD" so fingerprints of copies downloaded before the rename still match.
  return [`EXAMGUARD official copy`, `Paper: ${paper.title}`, `Subject: ${paper.subject}`, `Version: ${paper.version}`, `Paper ID: ${paper.id}`, "", ...lines, ""].join("\n");
}
export const SIGNATURE_BEGIN = "-----BEGIN GHOST PAPER SIGNATURE-----";
export const SIGNATURE_END = "-----END GHOST PAPER SIGNATURE-----";
/** Appends the signature block; the body before it stays identical to the unsigned official copy. */
export function attachSignature(body: string, sig: { institutionId: string; publicKey: string; signature: string }) {
  return `${body}${SIGNATURE_BEGIN}\nAlgorithm: Ed25519\nInstitution: ${sig.institutionId}\nPublic key: ${sig.publicKey}\nSignature: ${sig.signature}\n${SIGNATURE_END}\n`;
}
/** Splits a downloaded copy into its body and signature block, if it has one. */
export function splitSignature(text: string) {
  const at = text.lastIndexOf(SIGNATURE_BEGIN);
  if (at < 0) return { body: text, signature: null };
  const block = text.slice(at);
  const field = (n: string) => block.match(new RegExp(`^${n}: (.+)$`, "m"))?.[1]?.trim();
  const institutionId = field("Institution");
  const signature = field("Signature");
  if (!block.includes(SIGNATURE_END) || !institutionId || !signature) return { body: text.slice(0, at), signature: { malformed: true as const } };
  return { body: text.slice(0, at), signature: { malformed: false as const, institutionId, signature } };
}
const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();
/** Questions of the paper whose text appears in the uploaded text. */
export function matchedQuestions(items: PaperItem[], text: string) {
  const hay = norm(text);
  return items.filter((q) => q.body.length >= 12 && hay.includes(norm(q.body))).length;
}
export async function sha256Hex(data: BufferSource) {
  const d = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
