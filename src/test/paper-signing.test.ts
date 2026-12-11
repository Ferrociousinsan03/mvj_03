import { describe, expect, it, beforeAll } from "vitest";
import { attachSignature, splitSignature, officialPaperText } from "@/lib/examguard";

beforeAll(() => { process.env["PAPER_SIGNING_SECRET"] = "test-secret-for-signing-0123456789abcdef"; });
const body = officialPaperText({ id: "p1", title: "T", subject: "maths", version: 1 }, [{ body: "What is two plus two equal to?", topic: "a", marks: 1 }]);

describe("paper signatures", () => {
  it("verifies an untouched signed copy and keeps the body identical", async () => {
    const { signPaperBody, institutionPublicKey, verifyPaperBody } = await import("@/lib/paper-signing.server");
    const text = attachSignature(body, { institutionId: "inst-a", publicKey: await institutionPublicKey("inst-a"), signature: await signPaperBody("inst-a", body) });
    const split = splitSignature(text);
    expect(split.body).toBe(body);
    if (!split.signature || split.signature.malformed) throw new Error("no signature");
    expect(await verifyPaperBody(split.signature.institutionId, split.body, split.signature.signature)).toBe(true);
  });
  it("rejects edited text", async () => {
    const { signPaperBody, verifyPaperBody } = await import("@/lib/paper-signing.server");
    const sig = await signPaperBody("inst-a", body);
    expect(await verifyPaperBody("inst-a", body.replace("two plus two", "three plus three"), sig)).toBe(false);
  });
  it("rejects a signature claimed for another institution", async () => {
    const { signPaperBody, verifyPaperBody } = await import("@/lib/paper-signing.server");
    expect(await verifyPaperBody("inst-b", body, await signPaperBody("inst-a", body))).toBe(false);
  });
});
