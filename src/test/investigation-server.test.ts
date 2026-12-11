import { describe, it, expect, vi, beforeEach } from "vitest";
import { streamResponse, PaymentRequiredError, NetworkError, type GatewayStream, type EventFor } from "@lovable.dev/ai-gateway";
import { analyzeIntegrity, investigationFailure } from "@/lib/investigation.server";
vi.mock("@lovable.dev/ai-gateway", async importOriginal => ({ ...await importOriginal<typeof import("@lovable.dev/ai-gateway")>(), streamResponse: vi.fn() }));
const report = { summary: "Insufficient evidence", assessment: "inconclusive", findings: [], limitations: ["Source not verified"], next_steps: ["Obtain original evidence"] };
type Event = EventFor<"responses", "openai/gpt-6-astra">;
const delta: Event = { type: "response.output_text.delta", delta: JSON.stringify(report), content_index: 0, item_id: "item", output_index: 0, logprobs: [], sequence_number: 1 };
const completed: Event = { type: "response.completed", sequence_number: 2, response: { access_programs: null, created_at: 0, error: null, id: "response", incomplete_details: null, instructions: null, object: "response", output: [], parallel_tool_calls: false, status: "completed" } };
function mockStream(events: Event[]): GatewayStream<Event> {
  return { async *[Symbol.asyncIterator]() { yield* events; }, toResponse: () => new Response() };
}
beforeEach(() => vi.clearAllMocks());
describe("Integrity stream and failure handling", () => {
  it("consumes the complete stream and validates its report", async () => {
    vi.mocked(streamResponse).mockResolvedValue(mockStream([delta, completed]));
    expect(await analyzeIntegrity("Concern", "Evidence", "")).toEqual(report);
    expect(streamResponse).toHaveBeenCalledTimes(1);
  });
  it("does not accept partial text as a completed report", async () => {
    vi.mocked(streamResponse).mockResolvedValue(mockStream([delta]));
    await expect(analyzeIntegrity("Concern", "Evidence", "")).rejects.toThrow("without a complete report");
    expect(streamResponse).toHaveBeenCalledTimes(1);
  });
  it("preserves credit remedies and does not replay generation", async () => {
    const error = new PaymentRequiredError("No credit");
    vi.mocked(streamResponse).mockRejectedValue(error);
    await expect(analyzeIntegrity("Concern", "Evidence", "")).rejects.toBe(error);
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(investigationFailure(error)).toContain("restore credits");
    expect(streamResponse).toHaveBeenCalledTimes(1);
    log.mockRestore();
  });
  it("warns that an unknown generation outcome may have been billed", () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(investigationFailure(new NetworkError("Network interrupted", { outcome: "unknown" }))).toContain("may still have been billed");
    expect(streamResponse).not.toHaveBeenCalled();
    log.mockRestore();
  });
});
