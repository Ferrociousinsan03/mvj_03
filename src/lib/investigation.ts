import { z } from "zod";
export const investigationInput = z.object({
  institution: z.string().uuid(), title: z.string().trim().min(3).max(200),
  concern: z.string().trim().min(10).max(6000), evidence: z.string().trim().min(10).max(20000),
  paper: z.string().uuid().optional(),
});
export const reportSchema = z.object({
  summary: z.string().min(1).max(4000),
  assessment: z.enum(["concern_identified", "inconclusive", "no_supported_concern"]),
  findings: z.array(z.object({
    title: z.string().min(1).max(300), explanation: z.string().min(1).max(2500),
    source: z.enum(["evidence", "paper"]), quote: z.string().min(1).max(1500),
    alternative: z.string().min(1).max(1500), next_step: z.string().min(1).max(1500),
  })).max(8),
  limitations: z.array(z.string().min(1).max(1500)).min(1).max(8),
  next_steps: z.array(z.string().min(1).max(1500)).min(1).max(8),
});
export type InvestigationReport = z.infer<typeof reportSchema>;
export function groundedReport(value: unknown, evidence: string, paper: string) {
  const report = reportSchema.parse(value);
  for (const finding of report.findings) {
    const source = finding.source === "evidence" ? evidence : paper;
    if (!source.includes(finding.quote)) throw new Error("The AI report included an unsupported quotation.");
  }
  return report;
}
export const reviewInput = z.object({ id: z.string().uuid(), status: z.enum(["follow_up", "dismissed"]), notes: z.string().trim().min(10).max(6000) });
export const assessmentLabels = { concern_identified: "Concern identified · human review required", inconclusive: "Inconclusive · more evidence needed", no_supported_concern: "No supported concern in supplied evidence" };
