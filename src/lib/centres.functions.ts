import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const uuid = z.string().uuid();

export const getCentres = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const s = context.supabase;
    const [centres, members, distributions, assignments] = await Promise.all([
      s.from("centres").select("*").order("created_at", { ascending: false }).limit(200),
      s.from("centre_members").select("*").limit(1000),
      s.from("distributions").select("*").order("created_at", { ascending: false }).limit(1000),
      s.rpc("centre_assignments"),
    ]);
    for (const r of [centres, members, distributions, assignments])
      if (r.error) throw new Error(r.error.message);
    return {
      centres: centres.data ?? [],
      members: members.data ?? [],
      distributions: distributions.data ?? [],
      assignments: assignments.data ?? [],
    };
  });

export const centreCommandSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("create"),
    institution: uuid,
    name: z.string().trim().min(2).max(120),
    code: z.string().trim().min(2).max(30),
    city: z.string().trim().max(120),
  }),
  z.object({ action: z.literal("member"), centre: uuid, user: uuid }),
  z.object({ action: z.literal("distribute"), paper: uuid, centres: z.array(uuid).min(1).max(200) }),
]);
export type CentreCommand = z.infer<typeof centreCommandSchema>;

export const centreCommand = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(centreCommandSchema)
  .handler(async ({ context, data }) => {
    const s = context.supabase;
    const r =
      data.action === "create"
        ? await s.rpc("create_centre", { _institution: data.institution, _name: data.name, _code: data.code, _city: data.city })
        : data.action === "member"
          ? await s.rpc("add_centre_member", { _centre: data.centre, _user: data.user })
          : await s.rpc("distribute_paper", { _paper: data.paper, _centres: data.centres });
    if (r.error) throw new Error(r.error.message);
    return { ok: true };
  });

export const openCentrePaper = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: uuid }))
  .handler(async ({ context, data }) => {
    const r = await context.supabase.rpc("open_centre_paper", { _distribution: data.id });
    if (r.error) throw new Error(r.error.message);
    const paper = r.data as { title: string; subject: string; version: number; content: unknown };
    const json = JSON.stringify(paper.content);
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(json));
    const sha256 = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
    const content = Array.isArray(paper.content)
      ? paper.content.map((q) => {
          const o = (q ?? {}) as Record<string, unknown>;
          return { topic: String(o["topic"] ?? ""), body: String(o["body"] ?? ""), marks: Number(o["marks"] ?? 1) };
        })
      : [];
    return { title: paper.title, subject: paper.subject, version: paper.version, content, sha256 };
  });
