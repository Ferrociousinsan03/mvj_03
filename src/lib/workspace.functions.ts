import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import type { Workspace } from "./examguard";
import { sampleQuestionRows } from "./sample-questions";
export const getWorkspace = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<Workspace> => {
    const s = context.supabase;
    const [institutions, roles, questions, papers, approvals, trustees] =
      await Promise.all([
        s.from("institutions").select("*").order("created_at", { ascending: false }).limit(100),
        s.from("user_roles").select("*").limit(300),
        s.from("questions").select("*").order("created_at", { ascending: false }).limit(200),
        s
          .from("papers")
          .select(
            "id,institution_id,title,subject,version,scheduled_at,created_by,created_at,question_count",
          )
          .order("created_at", { ascending: false })
          .limit(100),
        s.from("approvals").select("*").limit(500),
        s.from("paper_trustees").select("*").limit(500),
      ]);
    const [activity, registration] = await Promise.all([
      s.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(100),
      s.from("access_requests").select("*").eq("user_id", context.userId).maybeSingle(),
    ]);
    for (const r of [
      institutions,
      roles,
      questions,
      papers,
      approvals,
      trustees,
      activity,
      registration,
    ])
      if (r.error) throw new Error(r.error.message);
    return {
      institutions: institutions.data ?? [],
      roles: roles.data ?? [],
      questions: questions.data ?? [],
      papers: (papers.data ?? []).map((p) => ({ ...p, content: [] })),
      approvals: approvals.data ?? [],
      trustees: trustees.data ?? [],
      activity: activity.data ?? [],
      registration: registration.data,
      userId: context.userId,
      email: String(context.claims["email"] ?? ""),
    };
  });
const uuid = z.string().uuid();
export const addDummyQuestions = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ institution: uuid }))
  .handler(async ({ context, data }) => {
    const allowed = await context.supabase.rpc("institution_access", {
      _institution: data.institution, _roles: ["institution_admin", "question_setter"],
    });
    if (allowed.error || !allowed.data) throw new Error("Question-bank access required for this institution.");
    const result = await context.supabase.from("questions").upsert(
      sampleQuestionRows(data.institution, context.userId),
      { onConflict: "institution_id,subject,topic,body", ignoreDuplicates: true },
    ).select("id");
    if (result.error) throw new Error(result.error.message);
    return { added: result.data.length };
  });
export const commandSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("question"),
    institution: uuid,
    subject: z.string().trim().min(1).max(120),
    topic: z.string().trim().min(1).max(120),
    body: z.string().trim().min(3).max(10000),
    difficulty: z.enum(["easy", "medium", "hard"]),
    marks: z.number().int().min(1).max(100),
    id: uuid.optional(),
  }),
  z.object({ action: z.literal("delete-question"), id: uuid }),
  z.object({
    action: z.literal("generate"),
    institution: uuid,
    title: z.string().trim().min(3).max(200),
    subject: z.string().trim().min(1).max(120),
    topics: z.number().int().min(1).max(30),
    perTopic: z.number().int().min(1).max(30),
  }),
  z.object({
    action: z.literal("schedule"),
    id: uuid,
    time: z.string().datetime({ offset: true }),
  }),
  z.object({ action: z.literal("revise"), id: uuid, title: z.string().trim().min(3).max(200) }),
  z.object({
    action: z.literal("review"),
    id: uuid,
    version: z.number().int().min(1),
    decision: z.enum(["approve", "reject"]),
  }),
  z.object({ action: z.literal("assign"), id: uuid, users: z.array(uuid).length(5) }),
  z.object({
    action: z.literal("invite"),
    institution: uuid,
    user: uuid,
    role: z.enum(["question_setter", "trustee", "centre", "investigator"]),
  }),
  z.object({
    action: z.literal("register"),
    type: z.enum(["administrator", "exam_applicant"]),
    name: z.string().max(120),
    institution: uuid.optional(),
  }),
]);
export type Command = z.infer<typeof commandSchema>;
export const workspaceCommand = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(commandSchema)
  .handler(async ({ data, context }) => {
    const s = context.supabase;
    let error: { message: string } | null = null;
    switch (data.action) {
      case "question": {
        const row = {
          institution_id: data.institution,
          subject: data.subject,
          topic: data.topic,
          body: data.body,
          difficulty: data.difficulty,
          marks: data.marks,
        };
        const result = data.id
          ? await s.from("questions").update(row).eq("id", data.id).select("id").single()
          : await s
              .from("questions")
              .insert({ ...row, created_by: context.userId })
              .select("id")
              .single();
        error = result.error;
        break;
      }
      case "delete-question": {
        const r = await s.from("questions").delete().eq("id", data.id).select("id").single();
        error = r.error;
        break;
      }
      case "generate": {
        const r = await s.rpc("generate_paper", {
          _institution: data.institution,
          _title: data.title,
          _subject: data.subject,
          _topics: data.topics,
          _per_topic: data.perTopic,
        });
        if (r.error) throw new Error(r.error.message);
        return { ok: true, paperId: r.data };
      }
      case "schedule": {
        if (new Date(data.time).getTime() <= Date.now())
          throw new Error("Choose a future release time");
        const r = await s
          .from("papers")
          .update({ scheduled_at: data.time })
          .eq("id", data.id)
          .select("id")
          .single();
        error = r.error;
        break;
      }
      case "revise": {
        const r = await s
          .from("papers")
          .update({ title: data.title })
          .eq("id", data.id)
          .select("id")
          .single();
        error = r.error;
        break;
      }
      case "review": {
        const r = await s.rpc("review_paper", {
          _paper: data.id,
          _version: data.version,
          _decision: data.decision,
        });
        error = r.error;
        break;
      }
      case "assign": {
        const r = await s.rpc("assign_trustees", { _paper: data.id, _users: data.users });
        error = r.error;
        break;
      }
      case "invite": {
        const r = await s.rpc("invite_role", {
          _user: data.user,
          _institution: data.institution,
          _role: data.role,
        });
        error = r.error;
        break;
      }
      case "register": {
        const r = await s.rpc("register_workspace", {
          _type: data.type,
          _name: data.name,
          ...(data.institution ? { _institution: data.institution } : {}),
        });
        error = r.error;
        break;
      }
    }
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const getPaperContent = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid() }))
  .handler(async ({ context, data }) => {
    const { data: paper, error } = await context.supabase
      .from("papers")
      .select("id,version,content")
      .eq("id", data.id)
      .single();
    if (error) throw new Error(error.message);
    return paper;
  });

export const downloadSignedPaper = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid() }))
  .handler(async ({ context, data }) => {
    const { officialPaperText, attachSignature } = await import("./examguard");
    const { signPaperBody, institutionPublicKey } = await import("./paper-signing.server");
    const { data: p, error } = await context.supabase
      .from("papers")
      .select("id,institution_id,title,subject,version,content")
      .eq("id", data.id)
      .single();
    if (error) throw new Error(error.message);
    const body = officialPaperText(p, p.content);
    const [signature, publicKey] = await Promise.all([signPaperBody(p.institution_id, body), institutionPublicKey(p.institution_id)]);
    return {
      text: attachSignature(body, { institutionId: p.institution_id, publicKey, signature }),
      filename: `${p.title.replace(/[^a-z0-9]+/gi, "-")}-v${p.version}-signed.txt`,
    };
  });

export const verifyLeakedPaper = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({ sha256: z.string().regex(/^[a-f0-9]{64}$/), text: z.string().max(300000).optional() }),
  )
  .handler(async ({ context, data }) => {
    const { officialPaperText, paperItems, matchedQuestions, sha256Hex, splitSignature } = await import("./examguard");
    const split = data.text ? splitSignature(data.text) : { body: "", signature: null };
    let signature: { status: "none" | "valid" | "invalid"; institution?: string } = { status: "none" };
    let bodyHash = data.sha256;
    if (split.signature) {
      bodyHash = await sha256Hex(new TextEncoder().encode(split.body));
      if (split.signature.malformed) signature = { status: "invalid" };
      else {
        const { verifyPaperBody } = await import("./paper-signing.server");
        const ok = await verifyPaperBody(split.signature.institutionId, split.body, split.signature.signature);
        const inst = ok
          ? (await context.supabase.from("institutions").select("name").eq("id", split.signature.institutionId).maybeSingle()).data?.name
          : undefined;
        signature = ok ? { status: "valid", institution: inst ?? "another institution" } : { status: "invalid" };
      }
    }
    const { data: papers, error } = await context.supabase
      .from("papers")
      .select("id,title,subject,version,content")
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) throw new Error(error.message);
    let exact: { id: string; title: string; version: number } | null = null;
    let best: { id: string; title: string; version: number; matched: number; total: number } | null = null;
    for (const p of papers ?? []) {
      const hash = await sha256Hex(new TextEncoder().encode(officialPaperText(p, p.content)));
      if (hash === data.sha256 || hash === bodyHash) exact = { id: p.id, title: p.title, version: p.version };
      if (data.text) {
        const items = paperItems(p.content);
        const matched = matchedQuestions(items, data.text);
        if (matched && (!best || matched > best.matched))
          best = { id: p.id, title: p.title, version: p.version, matched, total: items.length };
      }
    }
    return { exact, best, signature, checked: papers?.length ?? 0 };
  });
