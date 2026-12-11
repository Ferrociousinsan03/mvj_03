import { describe, it, expect } from "vitest";
import { officialPaperText, paperItems, matchedQuestions, sha256Hex } from "@/lib/examguard";
const paper = { id: "p1", title: "Maths", subject: "maths", version: 2 };
const content = [{ body: "Solve 2x + 3 = 11 for x.", topic: "Algebra", marks: 2 }, { body: "Differentiate x squared plus five.", topic: "Calculus", marks: 3 }];
describe("leaked paper verification", () => {
  it("an unchanged official copy matches its fingerprint, an edited one does not", async () => {
    const text = officialPaperText(paper, content);
    const ref = await sha256Hex(new TextEncoder().encode(text));
    expect(await sha256Hex(new TextEncoder().encode(text))).toBe(ref);
    expect(await sha256Hex(new TextEncoder().encode(text + " "))).not.toBe(ref);
  });
  it("counts questions copied into a retyped file", () => {
    expect(matchedQuestions(paperItems(content), "leak:\n solve 2x + 3 = 11   for x. other")).toBe(1);
  });
});
