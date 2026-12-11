import { describe, it, expect } from "vitest";
import {
  approvalCount,
  canSchedule,
  paperSize,
  paperSubjects,
  paperStatus,
  hashesMatch,
  type Approval,
  type Paper,
} from "@/lib/examguard";
const paper: Paper = {
  id: "paper",
  version: 2,
  title: "Mathematics",
  subject: "Math",
  institution_id: "school",
  content: [],
  question_count: 0,
  created_by: "setter",
  created_at: "2026-12-10",
  scheduled_at: null,
};
const vote = (trustee: string, version = 2, decision = "approve"): Approval => ({
  id: trustee,
  paper_id: "paper",
  version,
  trustee_id: trustee,
  decision,
  created_at: "2026-12-10",
});
const trustees = ["1", "2", "3", "4", "5"].map((user_id) => ({ paper_id: "paper", user_id }));
describe("EXAMGUARD examination requirements", () => {
  it("offers saved subject names only from the institution creating the paper", () => {
    expect(paperSubjects([
      { institution_id: "school", subject: "maths" },
      { institution_id: "school", subject: "maths" },
      { institution_id: "other", subject: "Physics" },
    ], "school")).toEqual(["maths"]);
    expect(paperSubjects([], "school")).toEqual([]);
  });
  it("allows the requested 12 topics with 10 questions each", () => {
    expect(paperSize(12, 10)).toBe(120);
  });
  it("defaults to 90 questions from 10 topics with 9 questions each", () => {
    expect(paperSize()).toBe(90);
  });
  it("requires at least three approvals from five assigned trustees", () => {
    expect(canSchedule(paper, [vote("1"), vote("2")], trustees)).toBe(false);
    expect(canSchedule(paper, [vote("1"), vote("2"), vote("3")], trustees)).toBe(true);
  });
  it("requires five distinct assigned trustees", () => {
    expect(canSchedule(paper, [vote("1"), vote("2"), vote("3")], trustees.slice(0, 4))).toBe(false);
    expect(
      canSchedule(
        paper,
        [vote("1"), vote("2"), vote("3")],
        [...trustees.slice(0, 4), trustees[0]!],
      ),
    ).toBe(false);
  });
  it("does not count approvals of an earlier paper version", () => {
    const approvals = [vote("1", 1), vote("2", 1), vote("3", 1)];
    expect(approvalCount(paper, approvals)).toBe(0);
    expect(canSchedule(paper, approvals, trustees)).toBe(false);
  });
  it("does not count a rejection as an approval", () => {
    expect(approvalCount(paper, [vote("1"), vote("2"), vote("3", 2, "reject")])).toBe(2);
  });
  it("does not mark a scheduled paper released before its release time", () => {
    const scheduled = { ...paper, scheduled_at: "2026-12-15T10:00:00Z" };
    expect(paperStatus(scheduled, [], Date.parse("2026-12-15T09:59:59Z"))).toBe("Scheduled");
    expect(paperStatus(scheduled, [], Date.parse("2026-12-15T10:00:00Z"))).toBe("Released");
  });
  it("detects a different document hash", () => {
    expect(hashesMatch("a".repeat(64), "b".repeat(64))).toBe(false);
    expect(hashesMatch("a".repeat(64), "A".repeat(64))).toBe(true);
  });
});

import { visibleSections } from "@/lib/examguard";
describe("role-based menu", () => {
  const roles = (role: string) => ({ userId: "u", roles: [{ user_id: "u", role } as never] });
  it("shows trustees only overview, approvals, verification and settings", () => {
    expect(visibleSections(roles("trustee"), false).map((s) => s.id)).toEqual(["dashboard", "approvals", "verification", "settings"]);
  });
  it("shows administrators every section", () => {
    expect(visibleSections(roles("institution_admin"), false)).toHaveLength(10);
  });
});
