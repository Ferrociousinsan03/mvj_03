import type { Workspace, Paper } from "./examguard";
import { createSampleQuestions } from "./sample-questions";
const institution = "00000000-0000-0000-0000-000000000001";
const makePaper = (
  id: string,
  title: string,
  subject: string,
  version: number,
  scheduled_at: string | null,
): Paper => ({
  id,
  institution_id: institution,
  title,
  subject,
  version,
  scheduled_at,
  content: [],
  question_count: 90,
  created_by: "sample-admin",
  created_at: "2026-12-10T08:00:00Z",
});
export const demoWorkspace: Workspace = {
  institutions: [{ id: institution, name: "Northbridge University", created_at: "2026-01-01" }],
  roles: [],
  userId: "sample-admin",
  email: "admin@example.edu",
  registration: null,
  questions: createSampleQuestions(institution),
  papers: [
    makePaper("EG-2026-024", "Applied Mathematics", "Mathematics", 2, null),
    makePaper("EG-2026-023", "Fundamentals of Physics", "Physics", 1, "2026-12-15T03:30:00Z"),
    makePaper("EG-2026-022", "Organic Chemistry", "Chemistry", 3, null),
    makePaper("EG-2026-021", "Computer Science I", "Computer Science", 1, "2026-12-14T04:30:00Z"),
  ],
  approvals: [
    {
      id: "a1",
      paper_id: "EG-2026-024",
      version: 2,
      trustee_id: "t1",
      decision: "approve",
      created_at: "2026-12-10",
    },
    {
      id: "a2",
      paper_id: "EG-2026-024",
      version: 2,
      trustee_id: "t2",
      decision: "approve",
      created_at: "2026-12-10",
    },
    ...["t1", "t2", "t3"].map((t, i) => ({
      id: `c${i}`,
      paper_id: "EG-2026-022",
      version: 3,
      trustee_id: t,
      decision: "approve",
      created_at: "2026-12-10",
    })),
  ],
  trustees: [],
  activity: [],
};
