import { describe, expect, it } from "vitest";
import { createSampleQuestions, sampleQuestionRows, sampleQuestionTopics } from "@/lib/sample-questions";
import { demoWorkspace } from "@/lib/demo-data";
describe("Dummy examination question bank", () => {
  it("provides 12 distinct topics with exactly 10 questions each", () => {
    expect(sampleQuestionTopics).toHaveLength(12);
    expect(new Set(sampleQuestionTopics.map(t => t.topic)).size).toBe(12);
    for (const topic of sampleQuestionTopics) {
      expect(topic.questions).toHaveLength(10);
      expect(new Set(topic.questions).size).toBe(10);
    }
  });
  it("provides 120 globally distinct questions and identifiers in the sample workspace", () => {
    expect(demoWorkspace.questions).toHaveLength(120);
    expect(new Set(demoWorkspace.questions.map(q => q.body)).size).toBe(120);
    expect(new Set(demoWorkspace.questions.map(q => q.id)).size).toBe(120);
  });
  it("assigns live import ownership to the chosen institution and authenticated user, not the sample setter", () => {
    const rows = sampleQuestionRows("institution-a", "user-a");
    expect(rows).toHaveLength(120);
    expect(rows.every(q => q.institution_id === "institution-a" && q.created_by === "user-a")).toBe(true);
    expect(rows.every(q => q.subject.includes("Dummy"))).toBe(true);
    expect(rows.every(q => !('id' in q) && !('created_at' in q))).toBe(true);
  });
  it("uses stable topic/body combinations so repeat imports can skip identical questions", () => {
    const first = createSampleQuestions("institution-a").map(q => `${q.topic}:${q.body}`);
    expect(createSampleQuestions("institution-a").map(q => `${q.topic}:${q.body}`)).toEqual(first);
    expect(new Set(first).size).toBe(120);
  });
});
