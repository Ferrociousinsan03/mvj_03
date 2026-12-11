import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import {
  Plus,
  Search,
  BookOpen,
  Files,
  Fingerprint,
  ScanSearch,
  Building2,
  ShieldCheck,
  Copy,
  Users,
  ScrollText,
  Eye,
  CalendarDays,
  Pencil,
  Trash2,
  Check,
  X,
  Clock3,
} from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Shell, WorkspaceLink } from "./shell";
import { Dashboard, Status } from "./dashboard";
import { Investigations } from "./investigations";
import { Centres } from "./centres";
import {
  sha256Hex,
  approvalCount,
  canSchedule,
  paperStatus,
  paperSize,
  paperSubjects,
  sections,
  type Workspace,
  type Paper,
  type Question,
} from "@/lib/examguard";
import { addDummyQuestions, downloadSignedPaper, getPaperContent, verifyLeakedPaper, workspaceCommand, type Command } from "@/lib/workspace.functions";
type Modal =
  | { type: "question"; question?: Question }
  | { type: "generate" }
  | { type: "paper" | "schedule" | "revise" | "assign"; paper: Paper }
  | { type: "invite" }
  | null;
const field = (f: FormData, key: string) => String(f.get(key) ?? "");
export function WorkspacePage({
  data,
  demo = false,
  section = "dashboard",
  q = "",
  onSearch,
}: {
  data: Workspace;
  demo?: boolean;
  section?: string;
  q?: string;
  onSearch: (q: string) => void;
}) {
  const [modal, setModal] = useState<Modal>(null);
  const queryClient = useQueryClient();
  const command = useServerFn(workspaceCommand);
  const importDummy = useServerFn(addDummyQuestions);
  const dummyMutation = useMutation({
    mutationFn: importDummy,
    onSuccess: async ({ added }) => {
      await queryClient.invalidateQueries({ queryKey: ["workspace"] });
      toast.success(added ? `${added} dummy questions added` : "All 120 dummy questions are already in your question bank");
    },
    onError: (e) => toast.error(e.message),
  });
  const loadPaper = useServerFn(getPaperContent);
  const signPaper = useServerFn(downloadSignedPaper);
  const paperId = modal?.type === "paper" ? modal.paper.id : "";
  const paperDetail = useQuery({
    queryKey: ["paper-content", paperId],
    queryFn: () => loadPaper({ data: { id: paperId } }),
    enabled: !demo && !!paperId,
  });
  const mutation = useMutation({
    mutationFn: (data: Command) => command({ data }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["workspace"] });
      setModal(null);
      toast.success("Workspace updated");
    },
    onError: (e) => toast.error(e.message),
  });
  const institution = data.institutions[0]?.id;
  const isAdmin =
    demo ||
    data.roles.some(
      (r) =>
        r.user_id === data.userId && (r.role === "super_admin" || r.role === "institution_admin"),
    );
  const canQuestions =
    isAdmin || data.roles.some((r) => r.user_id === data.userId && r.role === "question_setter");
  const label = sections.find((s) => s.id === section)?.label ?? "Overview";
  function run(data: Command) {
    if (demo) {
      toast.info("Sign in to use your live workspace. Preview records are sample data.");
      return;
    }
    mutation.mutate(data);
  }
  function searchSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onSearch(field(new FormData(e.currentTarget), "q"));
  }
  const myVote = (paperId: string, version: number) =>
    data.approvals.find(
      (a) => a.paper_id === paperId && a.version === version && a.trustee_id === data.userId,
    );
  const assignedToMe = (paperId: string) =>
    data.trustees.some((t) => t.paper_id === paperId && t.user_id === data.userId);
  const myPending = demo
    ? []
    : data.papers.filter((p) => assignedToMe(p.id) && !myVote(p.id, p.version) && !p.scheduled_at);
  const papers = data.papers.filter(
    (p) =>
      `${p.title} ${p.subject}`.toLowerCase().includes(q.toLowerCase()) &&
      (section !== "approvals" || isAdmin || assignedToMe(p.id)),
  );
  const questions = data.questions.filter((p) =>
    `${p.body} ${p.subject} ${p.topic}`.toLowerCase().includes(q.toLowerCase()),
  );
  const topicMap = new Map<string, typeof questions>();
  for (const question of questions) topicMap.set(question.topic, [...(topicMap.get(question.topic) ?? []), question]);
  const topicGroups = [...topicMap.entries()].sort((x, y) => x[0].localeCompare(y[0]));
  return (
    <Shell section={section} demo={demo} data={data} onSearch={onSearch}>
      {!demo && !data.registration && !data.roles.some((r) => r.user_id === data.userId) ? (
        <Registration pending={mutation.isPending} error={mutation.error?.message} onSubmit={run} />
      ) : !demo && data.registration?.requested_role === "exam_applicant" ? (
        <Applicant data={data} />
      ) : (
        <>
          {myPending.length > 0 && section !== "approvals" && (
            <div className="panel attention-item mb-4">
              <span className="attention-icon mint">
                <ShieldCheck size={18} />
              </span>
              <div>
                <strong>
                  {myPending.length} examination paper{myPending.length === 1 ? "" : "s"} waiting
                  for your approval
                </strong>
                <p>An administrator assigned you as a trustee. Read each paper, then approve or reject it.</p>
              </div>
              <WorkspaceLink demo={demo} section="approvals" className="primary-button">
                Review now
              </WorkspaceLink>
            </div>
          )}
          {section === "dashboard" ? (
            <Dashboard data={data} demo={demo} onCreate={() => setModal({ type: "generate" })} />
          ) : (
            <>
              <div className="page-heading">
                <div>
                  <div className="eyebrow">GHOST PAPER WORKSPACE</div>
                  <h1>{label}</h1>
                  <p>
                    {
                      (
                        {
                          questions:
                            "Create and organize the building blocks of every examination.",
                          papers: "Generate versioned papers and manage their release.",
                          approvals: "Five independent trustees. One accountable review process.",
                          team: "Manage your institution’s authorized examination team.",
                          audit: "A traceable record of examination activity.",
                          verification:
                            "Upload a leaked file to compare it with your original papers.",
                          centres: "Authorized distribution to your examination centres.",
                          investigations: "Evidence-based leads, never automatic accusations.",
                          settings: "Your institution and account information.",
                        } as Record<string, string>
                      )[section]
                    }
                  </p>
                </div>
                {section === "questions" && canQuestions && (
                  <button className="primary-button" onClick={() => setModal({ type: "question" })}>
                    <Plus size={16} /> Add question
                  </button>
                )}
                {section === "papers" && isAdmin && (
                  <button className="primary-button" onClick={() => setModal({ type: "generate" })}>
                    <Plus size={16} /> Generate paper
                  </button>
                )}
                {section === "team" && isAdmin && (
                  <button className="primary-button" onClick={() => setModal({ type: "invite" })}>
                    <Plus size={16} /> Assign role
                  </button>
                )}
              </div>
              {(section === "questions" || section === "papers" || section === "approvals") && (
                <div className="section-toolbar">
                  <form className="section-search" onSubmit={searchSubmit}>
                    <Search size={16} />
                    <input
                      key={q}
                      name="q"
                      defaultValue={q}
                      aria-label={`Search ${label.toLowerCase()}`}
                      placeholder={`Search ${label.toLowerCase()}…`}
                    />
                    <button className="icon-button" aria-label="Apply search">
                      <Search size={15} />
                    </button>
                  </form>
                  <span className="quiet-message">
                    {section === "questions" ? questions.length : papers.length} records
                  </span>
                </div>
              )}
              {section === "questions" && (
                <div className="form-note mb-4">
                  <strong>{demo ? "120 dummy examination questions" : "Dummy examination practice bank"}</strong>
                  <p>12 Mathematics topics with 10 distinct questions each. These examples are labeled Mathematics (Dummy), not approved examination content.</p>
                  {!demo && canQuestions && institution && (
                    <button className="secondary-button mt-3" disabled={dummyMutation.isPending} onClick={() => dummyMutation.mutate({ data: { institution } })}>
                      {dummyMutation.isPending ? "Adding dummy questions…" : "Add 120 dummy questions"}
                    </button>
                  )}
                  {!demo && <p className="mt-2">Existing questions are kept. Repeating the import skips identical dummy questions. Generate a paper using the subject Mathematics (Dummy).</p>}
                </div>
              )}
              {section === "questions" && (
                <div className="topic-groups">
                  {topicGroups.map(([topic, list]) => (
                    <details className="topic-group" key={topic} open={topicGroups.length <= 3 || !!q}>
                      <summary>
                        <span className="topic-name">{topic}</span>
                        <span className="mono-chip">{list.length} question{list.length === 1 ? "" : "s"}</span>
                      </summary>
                      <div className="record-list">
                  {list.map((question) => (
                    <article className="record-card" key={question.id}>
                      <div className="record-top">
                        <div>
                          <h3>
                            {question.subject} <span className="tag">{question.topic}</span>
                          </h3>
                          <div className="record-meta">
                            <span>{question.difficulty}</span>
                            <span>{question.marks} marks</span>
                            <span>Setter: {question.created_by.slice(0, 8)}</span>
                          </div>
                        </div>
                        <BookOpen size={20} className="text-primary" />
                      </div>
                      <p className="record-body">{question.body}</p>
                      {canQuestions && (
                        <div className="record-actions">
                          <button
                            className="secondary-button"
                            onClick={() => setModal({ type: "question", question })}
                          >
                            <Pencil size={13} /> Edit
                          </button>
                          <button
                            className="secondary-button"
                            onClick={() => {
                              if (window.confirm("Delete this question from the question bank?"))
                                run({ action: "delete-question", id: question.id });
                            }}
                          >
                            <Trash2 size={13} /> Delete
                          </button>
                        </div>
                      )}
                    </article>
                  ))}
                      </div>
                    </details>
                  ))}
                  {!questions.length && (
                    <div className="panel empty-state">
                      <BookOpen size={34} />
                      <h3>{q ? "No matching questions" : "Build your question bank"}</h3>
                      <p>
                        {q
                          ? "Try another subject, topic or phrase."
                          : "Add questions by subject, topic and difficulty. The default paper needs 10 topics with at least 9 questions each."}
                      </p>
                      {canQuestions && (
                        <button
                          className="primary-button"
                          onClick={() => setModal({ type: "question" })}
                        >
                          Add your first question
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
              {section === "papers" && isAdmin && (
                <PaperSteps
                  data={data}
                  demo={demo}
                  onGenerate={() => setModal({ type: "generate" })}
                />
              )}
              {(section === "papers" || section === "approvals") && (
                <div className="record-list">
                  {papers.map((paper) => {
                    const count = approvalCount(paper, data.approvals);
                    const assigned = data.trustees.filter((t) => t.paper_id === paper.id);
                    const mayReview =
                      assigned.some((t) => t.user_id === data.userId) &&
                      !data.approvals.some(
                        (a) =>
                          a.paper_id === paper.id &&
                          a.version === paper.version &&
                          a.trustee_id === data.userId,
                      );
                    return (
                      <article className="record-card" key={paper.id}>
                        <div className="record-top">
                          <div>
                            <h3>{paper.title}</h3>
                            <div className="record-meta">
                              <span>{paper.subject}</span>
                              <span>Version {paper.version}</span>
                              <span>
                                {paper.question_count ??
                                  (Array.isArray(paper.content) ? paper.content.length : 0)}{" "}
                                questions
                              </span>
                            </div>
                          </div>
                          <Status
                            value={paperStatus(
                              paper,
                              data.approvals,
                              demo ? Date.parse("2026-12-10") : Date.now(),
                            )}
                          />
                        </div>
                        <p className="record-meta">
                          <ShieldCheck size={14} /> {count} / 5 approvals · {assigned.length}{" "}
                          trustees assigned
                          {paper.scheduled_at && (
                            <>
                              {" "}
                              · Releases{" "}
                              {new Date(paper.scheduled_at).toLocaleString("en-GB", {
                                timeZone: "UTC",
                              })}{" "}
                              UTC
                            </>
                          )}
                        </p>
                        <div className="record-actions">
                          <button
                            className="secondary-button"
                            onClick={() => setModal({ type: "paper", paper })}
                          >
                            <Eye size={13} /> Review paper
                          </button>
                          {isAdmin && (
                            <>
                              <button
                                className="secondary-button"
                                onClick={() => setModal({ type: "assign", paper })}
                              >
                                <Users size={13} /> Assign trustees
                              </button>
                              <button
                                className="secondary-button"
                                onClick={() => setModal({ type: "revise", paper })}
                              >
                                <Pencil size={13} /> New version
                              </button>
                              <button
                                className="primary-button"
                                disabled={
                                  !demo && !canSchedule(paper, data.approvals, data.trustees)
                                }
                                onClick={() => setModal({ type: "schedule", paper })}
                              >
                                <CalendarDays size={13} /> Schedule release
                              </button>
                            </>
                          )}
                          {mayReview && (
                            <>
                              <button
                                className="primary-button"
                                disabled={mutation.isPending}
                                onClick={() =>
                                  run({
                                    action: "review",
                                    id: paper.id,
                                    version: paper.version,
                                    decision: "approve",
                                  })
                                }
                              >
                                <Check size={13} /> Approve version {paper.version}
                              </button>
                              <button
                                className="secondary-button"
                                disabled={mutation.isPending}
                                onClick={() =>
                                  run({
                                    action: "review",
                                    id: paper.id,
                                    version: paper.version,
                                    decision: "reject",
                                  })
                                }
                              >
                                <X size={13} /> Reject
                              </button>
                            </>
                          )}
                        </div>
                        {assignedToMe(paper.id) && (
                          <p className="record-meta">
                            <strong>
                              Your decision on version {paper.version}:{" "}
                              {myVote(paper.id, paper.version)?.decision === "approve"
                                ? "Approved"
                                : myVote(paper.id, paper.version)?.decision === "reject"
                                  ? "Rejected"
                                  : "Waiting for your review"}
                            </strong>
                          </p>
                        )}
                        {section === "approvals" && (
                          <p className="form-note mt-4">
                            {mayReview
                              ? "Read the complete paper before recording your decision."
                              : "Only assigned trustees can record a decision. Three approvals on this exact version are required to schedule release."}
                          </p>
                        )}
                      </article>
                    );
                  })}
                  {!papers.length && (
                    <div className="panel empty-state">
                      <Files size={34} />
                      <h3>
                        {q
                          ? "No matching papers"
                          : section === "approvals" && !isAdmin
                            ? "No papers assigned to you yet"
                            : "No examination papers yet"}
                      </h3>
                      <p>
                        {q
                          ? "Try a different search."
                          : "Add enough questions, then generate a paper. Assign five trustees to start the approval process."}
                      </p>
                      {isAdmin && (
                        <button
                          className="primary-button"
                          onClick={() => setModal({ type: "generate" })}
                        >
                          Generate a paper
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
              {section === "verification" && <Verification demo={demo} />}
              {section === "centres" && <Centres data={data} demo={demo} />}
              {section === "investigations" && <Investigations data={data} demo={demo} />}
              {section === "audit" && (
                <div className="panel">
                  <div className="panel-heading">
                    <h2>Activity history</h2>
                    <span className="quiet-message">Latest 100 records</span>
                  </div>
                  {data.activity.map((a) => (
                    <div className="attention-item" key={a.id}>
                      <span className="attention-icon mint">
                        <ScrollText size={18} />
                      </span>
                      <div>
                        <strong>{a.event}</strong>
                        <p>
                          Actor: {a.actor_id} · Record: {a.entity_id}
                        </p>
                        <p>
                          {new Date(a.created_at).toLocaleString("en-GB", { timeZone: "UTC" })} UTC
                        </p>
                      </div>
                    </div>
                  ))}
                  {!data.activity.length && (
                    <div className="empty-state">
                      <ScrollText size={32} />
                      <h3>
                        {demo ? "Sample activity is shown on Overview" : "No recorded activity yet"}
                      </h3>
                      <p>
                        Question creation, paper generation and trustee decisions appear here for
                        authorized administrators.
                      </p>
                    </div>
                  )}
                </div>
              )}
              {section === "team" && (
                <div className="record-list">
                  <div className="form-note">
                    Users must sign in before a role can be assigned. Ask them to share their
                    account ID from Settings. An institution administrator can assign staff roles
                    only within their own institution.
                  </div>
                  {data.roles.map((r) => (
                    <div className="record-card" key={r.id}>
                      <div className="record-top">
                        <div>
                          <h3>{r.role.replaceAll("_", " ")}</h3>
                          <p className="record-meta">Account {r.user_id}</p>
                        </div>
                        <Users size={20} />
                      </div>
                    </div>
                  ))}
                  {!data.roles.length && (
                    <div className="panel empty-state">
                      <Users size={32} />
                      <h3>No live team members in the preview</h3>
                      <p>
                        Sign in and create your institution workspace to assign question setters,
                        trustees, centre staff and investigators.
                      </p>
                      <Link to="/auth" className="primary-button">
                        Open your workspace
                      </Link>
                    </div>
                  )}
                </div>
              )}
              {section === "settings" && (
                <div className="panel verification-form">
                  <h2 className="text-lg font-semibold">Workspace information</h2>
                  <div className="field">
                    Institution{" "}
                    <span className="form-note">
                      {data.institutions[0]?.name ?? "Not assigned"}
                    </span>
                  </div>
                  <div className="field">
                    Institution ID{" "}
                    <code className="hash-output">{institution ?? "Not assigned"}</code>
                  </div>
                  <div className="field">
                    Your account ID <code className="hash-output">{data.userId}</code>
                  </div>
                  {!demo && (
                    <button
                      className="secondary-button"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(data.userId);
                          toast.success("Account ID copied");
                        } catch {
                          toast.error("Select and copy your account ID above.");
                        }
                      }}
                    >
                      <Copy size={14} /> Copy account ID
                    </button>
                  )}
                  <div className="form-note">
                    No additional user profiles are stored. Roles are separately protected.
                    Examination content is never accessible to signed-out visitors.
                  </div>
                </div>
              )}
            </>
          )}
        </>
      )}
      <Dialog
        open={!!modal}
        onOpenChange={(open) => {
          if (!open) setModal(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-auto rounded-xl">
          <DialogTitle>
            {modal?.type === "question"
              ? modal.question
                ? "Edit question"
                : "Add a question"
              : modal?.type === "generate"
                ? "Generate examination paper"
                : modal?.type === "paper"
                  ? "Review examination paper"
                  : modal?.type === "schedule"
                    ? "Schedule paper release"
                    : modal?.type === "revise"
                      ? "Create a new paper version"
                      : modal?.type === "assign"
                        ? "Assign five trustees"
                        : "Assign a staff role"}
          </DialogTitle>
          <DialogDescription>
            {demo
              ? "You’re viewing sample data. Sign in to save changes in your own institution."
              : "Changes are saved securely in your institution workspace."}
          </DialogDescription>
          {modal && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                if (demo) {
                  run({
                    action: "generate",
                    institution: institution ?? "",
                    title: "Preview paper",
                    subject: "Mathematics",
                    topics: 10,
                    perTopic: 9,
                  });
                  return;
                }
                switch (modal.type) {
                  case "question":
                    if (institution)
                      run({
                        action: "question",
                        institution,
                        subject: field(f, "subject"),
                        topic: field(f, "topic"),
                        body: field(f, "body"),
                        difficulty: field(f, "difficulty") as "easy" | "medium" | "hard",
                        marks: Number(f.get("marks")),
                        ...(modal.question ? { id: modal.question.id } : {}),
                      });
                    break;
                  case "generate":
                    if (institution)
                      run({
                        action: "generate",
                        institution,
                        title: field(f, "title"),
                        subject: field(f, "subject"),
                        topics: Number(f.get("topics")),
                        perTopic: Number(f.get("perTopic")),
                      });
                    break;
                  case "schedule":
                    run({
                      action: "schedule",
                      id: modal.paper.id,
                      time: new Date(field(f, "time")).toISOString(),
                    });
                    break;
                  case "revise":
                    run({ action: "revise", id: modal.paper.id, title: field(f, "title") });
                    break;
                  case "assign":
                    run({
                      action: "assign",
                      id: modal.paper.id,
                      users: f.getAll("users").map(String),
                    });
                    break;
                  case "invite":
                    if (institution)
                      run({
                        action: "invite",
                        institution,
                        user: field(f, "user"),
                        role: field(f, "role") as "trustee",
                      });
                    break;
                  case "paper":
                    break;
                }
              }}
            >
              {modal.type === "question" && (
                <div className="form-grid">
                  <label className="field">
                    Subject
                    <input
                      name="subject"
                      required
                      maxLength={120}
                      defaultValue={modal.question?.subject}
                      placeholder="e.g. Mathematics"
                    />
                  </label>
                  <label className="field">
                    Topic
                    <input
                      name="topic"
                      required
                      maxLength={120}
                      defaultValue={modal.question?.topic}
                      placeholder="e.g. Linear algebra"
                    />
                  </label>
                  <label className="field span-two">
                    Question
                    <textarea
                      name="body"
                      required
                      minLength={3}
                      maxLength={10000}
                      defaultValue={modal.question?.body}
                      placeholder="Enter the complete question…"
                    />
                  </label>
                  <label className="field">
                    Difficulty
                    <select name="difficulty" defaultValue={modal.question?.difficulty ?? "medium"}>
                      <option value="easy">Easy</option>
                      <option value="medium">Medium</option>
                      <option value="hard">Hard</option>
                    </select>
                  </label>
                  <label className="field">
                    Marks
                    <input
                      type="number"
                      name="marks"
                      min={1}
                      max={100}
                      defaultValue={modal.question?.marks ?? 1}
                      required
                    />
                  </label>
                </div>
              )}
              {modal.type === "generate" && (
                <div className="form-grid">
                  <label className="field span-two">
                    Examination title
                    <input
                      name="title"
                      required
                      minLength={3}
                      maxLength={200}
                      placeholder="e.g. Applied Mathematics — Semester I"
                    />
                  </label>
                  <label className="field span-two">
                    Subject
                    <select
                      name="subject"
                      required
                      defaultValue=""
                    >
                      <option value="" disabled>Choose a saved subject</option>
                      {paperSubjects(data.questions, institution ?? "").map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </label>
                  <label className="field">
                    Number of topics
                    <input
                      type="number"
                      name="topics"
                      min={1}
                      max={30}
                      defaultValue={10}
                      required
                    />
                  </label>
                  <label className="field">
                    Questions per topic
                    <input
                      type="number"
                      name="perTopic"
                      min={1}
                      max={30}
                      defaultValue={9}
                      required
                    />
                  </label>
                  <p className="form-note span-two">
                    Choose a subject saved in this institution’s question bank. You can change both
                    counts: 12 topics × 10 questions creates 120 questions. Every selected topic must
                    have enough saved questions. The starting values are 10 × 9 = {paperSize()} questions.
                  </p>
                </div>
              )}
              {modal.type === "schedule" && (
                <div className="form-grid">
                  <label className="field span-two">
                    Release date and time (your local time)
                    <input name="time" type="datetime-local" required />
                  </label>
                  <p className="form-note span-two">
                    Only papers with three approvals from five assigned trustees can be scheduled.
                    Centre distribution is not yet enabled.
                  </p>
                </div>
              )}
              {modal.type === "revise" && (
                <div className="form-grid">
                  <label className="field span-two">
                    Updated examination title
                    <input
                      name="title"
                      required
                      minLength={3}
                      maxLength={200}
                      defaultValue={modal.paper.title}
                    />
                  </label>
                  <p className="form-note span-two">
                    A changed title creates a new version. Previous approvals no longer count and
                    the release schedule is cleared.
                  </p>
                </div>
              )}
              {modal.type === "assign" && (
                <div>
                  <p className="form-note">
                    Select exactly five different trustees. Reviewers cannot be changed after
                    decisions have been recorded.
                  </p>
                  <div className="record-list mt-4">
                    {data.roles
                      .filter(
                        (r) =>
                          r.role === "trustee" && r.institution_id === modal.paper.institution_id,
                      )
                      .map((r) => (
                        <label className="role-option" key={r.id}>
                          <input type="checkbox" name="users" value={r.user_id} />
                          <span className="text-xs break-all">{r.user_id}</span>
                        </label>
                      ))}
                    {!data.roles.some((r) => r.role === "trustee") && (
                      <p className="quiet-message">
                        No trustees yet. Assign five trustee roles in Users & roles first.
                      </p>
                    )}
                  </div>
                </div>
              )}
              {modal.type === "invite" && (
                <div className="form-grid">
                  <label className="field span-two">
                    User account ID
                    <input
                      name="user"
                      required
                      placeholder="UUID copied from the user’s Settings"
                    />
                  </label>
                  <label className="field span-two">
                    Role
                    <select name="role">
                      <option value="question_setter">Question Setter</option>
                      <option value="trustee">Trustee</option>
                      <option value="centre">Examination Centre</option>
                      <option value="investigator">Investigator</option>
                    </select>
                  </label>
                </div>
              )}
              {modal.type === "paper" && (
                <>
                  <p className="form-note">
                    {modal.paper.title} · Version {modal.paper.version}. Review the complete
                    contents before deciding.
                  </p>
                  {!demo && paperDetail.isPending && (
                    <p className="quiet-message">Loading paper contents…</p>
                  )}
                  {paperDetail.error && (
                    <p className="form-error">
                      The paper could not be loaded. Close this window and try again.
                    </p>
                  )}
                  {paperDetail.data && paperDetail.data.version !== modal.paper.version && (
                    <p className="form-error">
                      This paper has changed. Close this window and refresh before reviewing.
                    </p>
                  )}
                  {paperDetail.data && (
                    <button
                      type="button"
                      className="secondary-button mt-3"
                      onClick={async () => {
                        try {
                          const { text, filename } = await signPaper({ data: { id: modal.paper.id } });
                          const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
                          const a = document.createElement("a");
                          a.href = url;
                          a.download = filename;
                          a.click();
                          setTimeout(() => URL.revokeObjectURL(url), 1000);
                          toast.success("Signed copy downloaded. The digital signature is the block at the very end of the file.");
                        } catch {
                          toast.error("The signed copy could not be created. Try again.");
                        }
                      }}
                    >
                      Download signed official copy
                    </button>
                  )}
                  {paperDetail.data && (
                    <p className="mt-2 text-sm text-muted-foreground">
                      Scroll to the end of the downloaded file to see the signature block, starting with “-----BEGIN GHOST PAPER SIGNATURE-----”. Upload the file on Paper verification to check it; any edit breaks the signature.
                    </p>
                  )}
                  <ol className="detail-questions mt-4">
                    {Array.isArray(paperDetail.data?.content ?? modal.paper.content) &&
                      (Array.isArray(paperDetail.data?.content)
                        ? paperDetail.data.content
                        : Array.isArray(modal.paper.content)
                          ? modal.paper.content
                          : []
                      ).map((item, i) => {
                        const obj =
                          typeof item === "object" && item !== null && !Array.isArray(item)
                            ? item
                            : null;
                        return (
                          <li key={i}>
                            {String(obj?.["body"] ?? "Question")}
                            <small className="block text-muted-foreground">
                              {String(obj?.["topic"] ?? "")} · {String(obj?.["marks"] ?? 1)} marks
                            </small>
                          </li>
                        );
                      })}
                  </ol>
                  {demo && (
                    <p className="quiet-message mt-4">
                      Question text is not included in these sample examination records.
                    </p>
                  )}
                </>
              )}
              {mutation.error && <p className="form-error mt-3">{mutation.error.message}</p>}
              <div className="form-actions">
                <button type="button" className="secondary-button" onClick={() => setModal(null)}>
                  Cancel
                </button>
                {modal.type !== "paper" &&
                  (demo ? (
                    <Link to="/auth" className="primary-button">
                      Create in my workspace
                    </Link>
                  ) : (
                    <button disabled={mutation.isPending} className="primary-button">
                      {mutation.isPending
                        ? "Saving…"
                        : modal.type === "generate"
                          ? "Generate paper"
                          : modal.type === "schedule"
                            ? "Schedule release"
                            : "Save changes"}
                    </button>
                  ))}
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </Shell>
  );
}
function Registration({
  pending,
  error,
  onSubmit,
}: {
  pending: boolean;
  error: string | undefined;
  onSubmit: (data: Command) => void;
}) {
  const [type, setType] = useState<"administrator" | "exam_applicant">("administrator");
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">WELCOME TO GHOST PAPER</div>
          <h1>Make this workspace yours.</h1>
          <p>Choose how you’ll use Ghost Paper to finish your account setup.</p>
        </div>
      </div>
      <form
        className="panel verification-form"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          onSubmit({
            action: "register",
            type,
            name: field(f, "name"),
            ...(field(f, "institution") ? { institution: field(f, "institution") } : {}),
          });
        }}
      >
        <h2 className="text-lg font-semibold">I’m signing up as</h2>
        <div className="role-options">
          <label className="role-option">
            <input
              type="radio"
              checked={type === "administrator"}
              onChange={() => setType("administrator")}
            />
            <Building2 size={17} />
            Administrator
          </label>
          <label className="role-option">
            <input
              type="radio"
              checked={type === "exam_applicant"}
              onChange={() => setType("exam_applicant")}
            />
            <Users size={17} />
            Exam Applicant
          </label>
        </div>
        {type === "administrator" ? (
          <>
            <label className="field">
              New institution name
              <input
                name="name"
                required
                minLength={2}
                maxLength={120}
                placeholder="Enter your institution’s name"
              />
            </label>
            <p className="form-note">
              This creates a new, isolated institution. You can manage its question bank, papers and
              staff, but you cannot access another institution or grant Super Administrator
              privileges.
            </p>
          </>
        ) : (
          <>
            <label className="field">
              Institution ID (optional)
              <input name="institution" placeholder="Ask your institution for its workspace ID" />
            </label>
            <p className="form-note">
              Your applicant registration will remain pending. Examination applications and
              applicant services are not enabled in this first release. You will never have access
              to confidential question papers.
            </p>
          </>
        )}
        {error && <p className="form-error">{error}</p>}
        <button className="primary-button" disabled={pending}>
          {pending
            ? "Creating workspace…"
            : type === "administrator"
              ? "Create institution workspace"
              : "Register as Exam Applicant"}
        </button>
      </form>
    </>
  );
}
function Applicant({ data }: { data: Workspace }) {
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">EXAM APPLICANT</div>
          <h1>Your applicant account</h1>
          <p>You’re registered with Ghost Paper.</p>
        </div>
      </div>
      <div className="panel empty-state">
        <Clock3 size={35} />
        <h3>Registration pending</h3>
        <p>
          Your account has no access to confidential question banks or unreleased examination
          papers. Applicant examination services are not enabled yet.
        </p>
        <div className="hash-output">Your account ID: {data.userId}</div>
      </div>
    </>
  );
}
function Verification({ demo }: { demo: boolean }) {
  const verify = useServerFn(verifyLeakedPaper);
  const [hash, setHash] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Awaited<ReturnType<typeof verify>> | null>(null);
  return (
    <form
      className="panel verification-form"
      onSubmit={async (e) => {
        e.preventDefault();
        const file = new FormData(e.currentTarget).get("file");
        if (!(file instanceof File) || !file.size) return;
        if (demo) {
          toast.info("Sign in to compare files with your institution’s papers.");
          return;
        }
        setBusy(true);
        setError("");
        setResult(null);
        try {
          const bytes = await file.arrayBuffer();
          const hex = await sha256Hex(bytes);
          setHash(hex);
          const isText = file.type.startsWith("text/") || /\.(txt|md|csv)$/i.test(file.name);
          const text = isText ? new TextDecoder().decode(bytes).slice(0, 300000) : undefined;
          setResult(await verify({ data: { sha256: hex, ...(text ? { text } : {}) } }));
        } catch {
          setError("This file could not be checked. Try again or use another file.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <h2 className="text-lg font-semibold">Check a leaked or suspicious paper</h2>
      <p className="quiet-message">
        Upload the file you found. Ghost Paper calculates its SHA-256 fingerprint and compares it
        with the official copy of every paper in your institution. Text files are also checked
        for questions copied from your papers.
      </p>
      <label className="field">
        Leaked or suspicious file
        <input type="file" name="file" required onChange={() => { setHash(""); setResult(null); }} />
      </label>
      <button className="primary-button" disabled={busy}>
        <Fingerprint size={16} />
        {busy ? "Comparing…" : "Compare with original papers"}
      </button>
      {hash && <code className="hash-output">File fingerprint: {hash}</code>}
      {result && result.signature.status === "none" && (
        <div role="status" className="verification-result mismatch">
          <strong>No digital signature in this file</strong>
          <p className="text-xs mt-2">
            This is an unsigned copy, so only its fingerprint and questions can be checked. To get a signed copy, open the paper’s Review window and click “Download signed official copy”; its file name ends in “-signed.txt”.
          </p>
        </div>
      )}
      {result && result.signature.status !== "none" && (
        <div role="status" className={`verification-result ${result.signature.status === "valid" ? "" : "mismatch"}`}>
          <strong>
            {result.signature.status === "valid"
              ? `Valid digital signature · issued by ${result.signature.institution}`
              : "Signature does not match — this copy was altered or forged"}
          </strong>
          <p className="text-xs mt-2">
            {result.signature.status === "valid"
              ? "Ghost Paper signed this exact text with the institution’s private key, and nothing has been changed since."
              : "The file carries a Ghost Paper signature block, but the text no longer matches what was signed."}
          </p>
        </div>
      )}
      {result && (
        <div role="status" className={`verification-result ${result.exact || result.best ? "mismatch" : ""}`}>
          <strong>
            {result.exact
              ? `Exact match: ${result.exact.title} · version ${result.exact.version}`
              : result.best
                ? `Questions copied from ${result.best.title} · version ${result.best.version}`
                : "No match with your papers"}
          </strong>
          <p className="text-xs mt-2">
            {result.exact
              ? "This file is byte-for-byte identical to the official copy of this paper. Treat this as a likely leak and investigate."
              : result.best
                ? `${result.best.matched} of ${result.best.total} questions appear word-for-word in this file, although the file itself is not the official copy.`
                : `Compared with ${result.checked} paper${result.checked === 1 ? "" : "s"}. Photos, scans or retyped papers will not match a fingerprint; use Leak investigations to analyse them.`}
          </p>
        </div>
      )}
      {error && <p className="form-error">{error}</p>}
      <p className="form-note">
        Download a paper’s signed official copy from its Review window. A valid signature proves the text was issued by your institution and is unchanged; neither check shows who shared it.
      </p>
    </form>
  );
}

function PaperSteps({ data, demo, onGenerate }: { data: Workspace; demo: boolean; onGenerate: () => void }) {
  const enough = paperSubjects(data.questions, data.institutions[0]?.id ?? "").length > 0;
  const generated = data.papers.length > 0;
  const staffed = data.papers.some(
    (p) => new Set(data.trustees.filter((t) => t.paper_id === p.id).map((t) => t.user_id)).size === 5,
  );
  const scheduled = data.papers.some((p) => !!p.scheduled_at);
  const steps = [
    { title: "Choose questions", text: "Save questions under one subject. Choose your topic and question counts when generating.", done: enough },
    { title: "Generate paper", text: "Pick a subject and let Ghost Paper assemble it.", done: generated },
    { title: "Assign 5 trustees", text: "Open the paper below and assign its reviewers.", done: staffed },
    { title: "Schedule release", text: "Once 3 trustees approve, set the release time.", done: scheduled },
  ];
  const current = steps.findIndex((s) => !s.done);
  return (
    <ol className="paper-steps" aria-label="Paper creation steps">
      {steps.map((s, i) => (
        <li key={s.title} className={s.done ? "done" : i === current ? "current" : ""}>
          <span className="step-dot">{s.done ? <ShieldCheck size={14} /> : i + 1}</span>
          <div>
            <strong>{s.title}</strong>
            <p>{s.text}</p>
            {i === current && i === 0 && (
              <WorkspaceLink demo={demo} section="questions" className="text-link">
                Go to question bank
              </WorkspaceLink>
            )}
            {i === current && i === 1 && (
              <button type="button" className="text-link" onClick={onGenerate}>
                Generate now
              </button>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
