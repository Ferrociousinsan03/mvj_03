import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { investigationInput, reviewInput } from "./investigation";
export const getInvestigations = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.from("investigations").select("id,title,institution_id,created_at,status,review_status,paper_id,paper_version,error_message").order("created_at", { ascending: false }).limit(50);
  if (error) throw new Error(error.message);
  return data ?? [];
});
export const getInvestigation = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator(reviewInput.pick({ id: true })).handler(async ({ context, data }) => {
  const result = await context.supabase.from("investigations").select("*").eq("id", data.id).single();
  if (result.error) throw new Error("Case not found or access denied.");
  return result.data;
});
export const investigate = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(investigationInput).handler(async ({ context, data }) => {
  const s = context.supabase;
  const allowed = await s.rpc("institution_access", { _institution: data.institution, _roles: ["institution_admin", "investigator"] });
  if (allowed.error || !allowed.data) throw new Error("Administrator or investigator access required.");
  let paperText = "", version: number | null = null;
  if (data.paper) {
    const p = await s.from("papers").select("id,institution_id,version,title,content").eq("id", data.paper).eq("institution_id", data.institution).single();
    if (p.error) throw new Error("Paper not found or access denied.");
    version = p.data.version;
    paperText = `${p.data.title}\nVersion ${version}\n` + (Array.isArray(p.data.content) ? p.data.content.map((q, i) => `${i + 1}. ${typeof q === "object" && q !== null && !Array.isArray(q) ? String(q["body"] ?? "") : ""}`).join("\n") : "");
    if (paperText.length > 60000) throw new Error("This paper is too large for one investigation. Submit a relevant excerpt as evidence instead.");
  }
  const row = await s.from("investigations").insert({ institution_id: data.institution, created_by: context.userId, title: data.title, concern: data.concern, evidence: data.evidence, paper_id: data.paper ?? null, paper_version: version, paper_snapshot: paperText || null }).select("id").single();
  if (row.error) throw new Error(row.error.code === "23505" ? "An analysis is already running for your account. Open that case rather than starting another." : row.error.message);
  const { analyzeIntegrity, investigationFailure } = await import("./investigation.server");
  try {
    const report = await analyzeIntegrity(data.concern, data.evidence, paperText);
    const saved = await s.from("investigations").update({ status: "completed", report }).eq("id", row.data.id).select("id").single();
    if (saved.error) throw new Error("Unable to save the completed report.");
    return { id: row.data.id, error: null };
  } catch (error) {
    const message = investigationFailure(error);
    const saved = await s.from("investigations").update({ status: "failed", error_message: message }).eq("id", row.data.id).select("id").single();
    if (saved.error) throw new Error("Analysis ended, but its final state could not be saved. Check the case before making another request.");
    return { id: row.data.id, error: message };
  }
});
export const reviewInvestigation = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(reviewInput).handler(async ({ context, data }) => {
  const { error } = await context.supabase.from("investigations").update({ review_status: data.status, review_notes: data.notes }).eq("id", data.id).eq("status", "completed").select("id").single();
  if (error) throw new Error("Review could not be saved. Confirm the case has completed and you have access.");
  return { ok: true };
});
