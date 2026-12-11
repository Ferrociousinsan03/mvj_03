import { describe, expect, it } from "vitest";
import { groundedReport, investigationInput, reviewInput } from "@/lib/investigation";
const finding = { title: "Unverified overlap", explanation: "Requires verification", source: "evidence", quote: "Solve x + 1 = 6.", alternative: "Could be a practice question", next_step: "Check original source" };
const report = { summary: "A lead, not proof", assessment: "inconclusive", findings: [finding], limitations: ["Source not verified"], next_steps: ["Human review required"] };
describe("Integrity investigations", () => {
  it("accepts only quotations grounded in submitted evidence", () => {
    expect(groundedReport(report, "Message: Solve x + 1 = 6.", "").findings).toHaveLength(1);
    expect(() => groundedReport(report, "Unrelated message", "")).toThrow("unsupported quotation");
  });
  it("does not allow a quotation to claim a paper source when no paper was supplied", () => {
    expect(() => groundedReport({ ...report, findings: [{ ...finding, source: "paper" }] }, "Solve x + 1 = 6.", "")).toThrow();
  });
  it("allows no findings and requires limitations and human next steps", () => {
    expect(groundedReport({ ...report, findings: [] }, "Evidence", "").findings).toHaveLength(0);
    expect(() => groundedReport({ ...report, limitations: [] }, finding.quote, "")).toThrow();
  });
  it("requires a substantive human review explanation", () => {
    const id = "00000000-0000-4000-8000-000000000001";
    expect(reviewInput.safeParse({ id, status: "dismissed", notes: "OK" }).success).toBe(false);
    expect(reviewInput.safeParse({ id, status: "follow_up", notes: "Original source needs verification." }).success).toBe(true);
  });
  it("bounds evidence and rejects unsupported verdicts", () => {
    expect(investigationInput.safeParse({ institution: "00000000-0000-4000-8000-000000000001", title: "Case", concern: "An unverified message", evidence: "x".repeat(20001) }).success).toBe(false);
    expect(() => groundedReport({ ...report, assessment: "guilty" }, finding.quote, "")).toThrow();
  });
});
