import {
  ShieldCheck,
  ArrowUpRight,
  ArrowRight,
  Plus,
  BookOpen,
  Files,
  Building2,
  ClipboardCheck,
  Clock3,
  Check,
  LockKeyhole,
  FileCheck2,
  ScanSearch,
  Fingerprint,
  Activity,
  ChevronRight,
  CalendarDays,
  CircleCheck,
  CircleAlert,
} from "lucide-react";
import { approvalCount, paperStatus, type Workspace } from "@/lib/examguard";
import { WorkspaceLink } from "./shell";
export function Status({ value }: { value: string }) {
  return (
    <span className={`status status-${value.toLowerCase().replaceAll(" ", "-")}`}>
      <span />
      {value}
    </span>
  );
}
export function Dashboard({
  data,
  demo,
  onCreate,
}: {
  data: Workspace;
  demo: boolean;
  onCreate: () => void;
}) {
  const pending = data.papers.filter(
    (p) => approvalCount(p, data.approvals) < 3 && !p.scheduled_at,
  );
  const approved = data.papers.filter((p) => approvalCount(p, data.approvals) >= 3);
  const total = demo ? 24 : data.papers.length;
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">YOUR EXAMINATION COMMAND CENTRE</div>
          <h1>Workspace overview</h1>
          <p>A clear view of your examinations. Security at every step.</p>
        </div>
        <button className="primary-button" onClick={onCreate}>
          <Plus size={17} /> Create examination
        </button>
      </div>
      <section className="security-banner">
        <div>
          <span className="banner-kicker">
            <span /> {demo ? "SECURE BY DESIGN" : "BUILT FOR EXAMINATION INTEGRITY"}
          </span>
          <h2>
            Every paper. Every centre.
            <br />
            One trusted system.
          </h2>
          <p>
            Manage the complete paper lifecycle with
            <br className="desktop-break" /> confidence, from question bank to examination day.
          </p>
          <WorkspaceLink demo={demo} section="papers" className="banner-link">
            Manage examinations <ArrowRight size={15} />
          </WorkspaceLink>
        </div>
        <div className="security-diagram" aria-hidden="true">
          <div className="diagram-orbit orbit-one" />
          <div className="diagram-orbit orbit-two" />
          <div className="diagram-line line-one" />
          <div className="diagram-line line-two" />
          <div className="diagram-line line-three" />
          <div className="diagram-node node-one">
            <Files size={20} />
          </div>
          <div className="diagram-node node-two">
            <Building2 size={20} />
          </div>
          <div className="diagram-node node-three">
            <LockKeyhole size={19} />
          </div>
          <div className="diagram-node node-four">
            <FileCheck2 size={20} />
          </div>
          <div className="diagram-shield">
            <ShieldCheck size={64} strokeWidth={1.4} />
          </div>
          <div className="diagram-chip">
            <CircleCheck size={13} /> Integrity comes first
          </div>
        </div>
      </section>
      <div className="stats-grid">
        {[
          {
            label: "Examination papers",
            value: total,
            note: demo ? "+4 this month" : "Created in your workspace",
            icon: Files,
            tone: "mint",
            sub: "Across all subjects",
          },
          {
            label: "Pending approvals",
            value: demo ? 3 : pending.length,
            note: "Awaiting trustee review",
            icon: ClipboardCheck,
            tone: "amber",
            sub: "3 of 5 approvals required",
          },
          {
            label: "Question bank",
            value: demo ? "1,284" : data.questions.length,
            note: demo ? "Across 12 subjects" : "Ready for paper generation",
            icon: BookOpen,
            tone: "blue",
            sub: demo ? "+86 questions this month" : "Latest 200 questions",
          },
          {
            label: "Examination centres",
            value: demo ? 18 : 0,
            note: demo ? "All centres verified" : "Distribution not yet enabled",
            icon: Building2,
            tone: "violet",
            sub: demo ? "2 new centres added" : "Secure rollout in progress",
          },
        ].map((s) => (
          <div className="stat-card" key={s.label}>
            <div className="stat-label">
              {s.label}
              <span className={`stat-icon ${s.tone}`}>
                <s.icon size={18} />
              </span>
            </div>
            <div className="stat-value">{s.value}</div>
            <div className={`stat-note ${s.tone === "mint" ? "positive" : ""}`}>
              {s.tone === "mint" && <ArrowUpRight size={13} />} {s.note}
            </div>
            <div className="stat-sub">{s.sub}</div>
          </div>
        ))}
      </div>
      <Charts data={data} demo={demo} />
      <div className="dashboard-grid">
        <div className="dashboard-left">
          <section className="panel examinations-panel">
            <div className="panel-heading">
              <div>
                <h2>Recent examination papers</h2>
                <p>Your latest papers and their current status.</p>
              </div>
              <WorkspaceLink demo={demo} section="papers" className="text-link">
                View all <ArrowRight size={14} />
              </WorkspaceLink>
            </div>
            <div className="table-scroll">
              <table className="paper-table">
                <thead>
                  <tr>
                    <th>EXAMINATION PAPER</th>
                    <th>STATUS</th>
                    <th>APPROVALS</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {data.papers.slice(0, 4).map((p, i) => (
                    <tr key={p.id}>
                      <td>
                        <WorkspaceLink demo={demo} section="papers" className="paper-name">
                          <span
                            className={`paper-symbol ${["mint", "blue", "amber", "violet"][i % 4]}`}
                          >
                            <Files size={18} />
                          </span>
                          <span>
                            <strong>{p.title}</strong>
                            <small>
                              {demo ? p.id : `EG-${p.id.slice(0, 8).toUpperCase()}`} <span>·</span>{" "}
                              v{p.version}
                            </small>
                          </span>
                        </WorkspaceLink>
                      </td>
                      <td>
                        <Status
                          value={paperStatus(
                            p,
                            data.approvals,
                            demo ? Date.parse("2026-12-10") : Date.now(),
                          )}
                        />
                      </td>
                      <td>
                        <div className="approval-dots">
                          {[0, 1, 2, 3, 4].map((n) => (
                            <span
                              key={n}
                              className={
                                n < approvalCount(p, data.approvals) ||
                                (demo && p.scheduled_at && n < 4)
                                  ? "filled"
                                  : ""
                              }
                            >
                              {n < approvalCount(p, data.approvals) ||
                              (demo && p.scheduled_at && n < 4) ? (
                                <Check size={9} />
                              ) : null}
                            </span>
                          ))}
                        </div>
                        <small className="approval-fraction">
                          {demo && p.scheduled_at ? 4 : approvalCount(p, data.approvals)} of 5
                          trustees
                        </small>
                      </td>
                      <td>
                        <WorkspaceLink demo={demo} section="papers" className="row-arrow">
                          <ChevronRight size={17} />
                        </WorkspaceLink>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!data.papers.length && (
                <div className="empty-state compact">
                  <Files size={29} />
                  <h3>Your first examination starts here</h3>
                  <p>Add questions, then generate your first paper.</p>
                  <button className="secondary-button" onClick={onCreate}>
                    <Plus size={15} /> Create examination
                  </button>
                </div>
              )}
            </div>
            <div className="panel-bottom">
              <LockKeyhole size={13} />
              <span>Release requires approval from at least 3 of 5 assigned trustees.</span>
            </div>
          </section>
          <section className="panel quick-actions">
            <div className="panel-heading">
              <div>
                <h2>Quick actions</h2>
                <p>Move your examination workflow forward.</p>
              </div>
            </div>
            <div className="quick-grid">
              {[
                {
                  id: "questions",
                  icon: BookOpen,
                  title: "Add questions",
                  desc: "Grow your question bank",
                  tone: "mint",
                },
                {
                  id: "papers",
                  icon: Files,
                  title: "Generate a paper",
                  desc: "Build from your question bank",
                  tone: "blue",
                },
                {
                  id: "verification",
                  icon: Fingerprint,
                  title: "Verify a paper",
                  desc: "Check document integrity",
                  tone: "violet",
                },
                {
                  id: "investigations",
                  icon: ScanSearch,
                  title: "Investigate a leak",
                  desc: "Review suspected evidence",
                  tone: "amber",
                },
              ].map((a) => (
                <WorkspaceLink key={a.id} demo={demo} section={a.id} className="quick-action">
                  <span className={`quick-icon ${a.tone}`}>
                    <a.icon size={20} />
                  </span>
                  <strong>{a.title}</strong>
                  <p>{a.desc}</p>
                  <ArrowUpRight size={14} className="quick-arrow" />
                </WorkspaceLink>
              ))}
            </div>
          </section>
          <section className="workflow-strip">
            <span className="workflow-icon">
              <ShieldCheck size={23} />
            </span>
            <div>
              <h3>A chain of trust, from start to finish.</h3>
              <p>
                Set questions <ChevronRight size={11} /> Generate <ChevronRight size={11} /> Approve{" "}
                <ChevronRight size={11} /> Schedule <ChevronRight size={11} /> Verify
              </p>
            </div>
            <LockKeyhole size={20} />
          </section>
        </div>
        <div className="dashboard-right">
          <section className="panel attention-panel">
            <div className="panel-heading">
              <h2>
                <span className="attention-dot" /> Needs your attention
              </h2>
              <span className="tiny-count">{demo ? 3 : pending.length}</span>
            </div>
            {demo ? (
              <>
                <div className="attention-item">
                  <span className="attention-icon amber">
                    <ClipboardCheck size={18} />
                  </span>
                  <div>
                    <strong>3 papers pending approval</strong>
                    <p>Trustee reviews are in progress.</p>
                    <WorkspaceLink demo={demo} section="approvals">
                      Review approvals <ArrowRight size={13} />
                    </WorkspaceLink>
                  </div>
                </div>
                <div className="attention-item">
                  <span className="attention-icon blue">
                    <Clock3 size={18} />
                  </span>
                  <div>
                    <strong>Next release in 4 days</strong>
                    <p>Computer Science I · Dec 14</p>
                    <WorkspaceLink demo={demo} section="papers">
                      View release schedule <ArrowRight size={13} />
                    </WorkspaceLink>
                  </div>
                </div>
                <div className="attention-item">
                  <span className="attention-icon violet">
                    <ScanSearch size={18} />
                  </span>
                  <div>
                    <strong>1 investigation in progress</strong>
                    <p>Evidence review is underway.</p>
                    <WorkspaceLink demo={demo} section="investigations">
                      View investigation <ArrowRight size={13} />
                    </WorkspaceLink>
                  </div>
                </div>
              </>
            ) : (
              <div className="attention-item">
                <span className="attention-icon mint">
                  <CircleCheck size={18} />
                </span>
                <div>
                  <strong>
                    {pending.length
                      ? `${pending.length} papers need review`
                      : "You’re ready to get started"}
                  </strong>
                  <p>
                    {pending.length
                      ? "Assign five trustees to each paper."
                      : "Add your question bank to begin."}
                  </p>
                  <WorkspaceLink demo={demo} section={pending.length ? "approvals" : "questions"}>
                    Continue workflow <ArrowRight size={13} />
                  </WorkspaceLink>
                </div>
              </div>
            )}
          </section>
          <section className="panel activity-panel">
            <div className="panel-heading">
              <h2>Recent activity</h2>
              <WorkspaceLink demo={demo} section="audit" className="icon-link">
                <ArrowUpRight size={16} />
              </WorkspaceLink>
            </div>
            <div className="activity-list">
              {(demo
                ? [
                    {
                      title: "Paper approved by trustee",
                      detail: "Organic Chemistry · v3",
                      time: "12 minutes ago",
                      tone: "mint",
                      icon: CircleCheck,
                    },
                    {
                      title: "Examination paper generated",
                      detail: "Applied Mathematics · v2",
                      time: "38 minutes ago",
                      tone: "blue",
                      icon: Files,
                    },
                    {
                      title: "New questions added",
                      detail: "Physics · 24 questions",
                      time: "1 hour ago",
                      tone: "violet",
                      icon: BookOpen,
                    },
                    {
                      title: "Release schedule updated",
                      detail: "Computer Science I",
                      time: "2 hours ago",
                      tone: "amber",
                      icon: CalendarDays,
                    },
                  ]
                : data.activity
                    .slice(0, 4)
                    .map((a) => ({
                      title: a.event,
                      detail: `Record ${a.entity_id?.slice(0, 8) ?? ""}`,
                      time: new Date(a.created_at).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        timeZone: "UTC",
                      }),
                      tone: "mint",
                      icon: Activity,
                    }))
              ).map((a, i) => (
                <div className="activity-item" key={i}>
                  <span className={`activity-symbol ${a.tone}`}>
                    <a.icon size={14} />
                  </span>
                  <div>
                    <strong>{a.title}</strong>
                    <p>{a.detail}</p>
                    <small>{a.time}</small>
                  </div>
                </div>
              ))}
              {!demo && !data.activity.length && (
                <p className="quiet-message">Your workspace activity will appear here.</p>
              )}
            </div>
            <WorkspaceLink demo={demo} section="audit" className="activity-all">
              View audit trail <ArrowRight size={14} />
            </WorkspaceLink>
          </section>
          <div className="trust-note">
            <ShieldCheck size={19} />
            <div>
              <strong>Accountable by design</strong>
              <p>
                Version-specific approvals.
                <br />A traceable examination lifecycle.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function Charts({ data, demo }: { data: Workspace; demo: boolean }) {
  const now = demo ? Date.parse("2026-12-10") : Date.now();
  const order = ["In review", "Approved", "Scheduled", "Released"];
  const counts = order.map(
    (label) => [label, data.papers.filter((p) => paperStatus(p, data.approvals, now) === label).length] as const,
  );
  const maxStatus = Math.max(1, ...counts.map(([, n]) => n));
  const topicMap = new Map<string, number>();
  for (const q of data.questions) topicMap.set(q.topic, (topicMap.get(q.topic) ?? 0) + 1);
  const topics = [...topicMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12);
  const maxTopic = Math.max(1, ...topics.map(([, n]) => n));
  return (
    <div className="chart-grid">
      <section className="panel chart-panel">
        <div className="panel-heading">
          <div>
            <h2>Paper pipeline</h2>
            <p>How many papers sit at each stage right now.</p>
          </div>
          <span className="mono-chip">{data.papers.length} papers</span>
        </div>
        <div className="column-chart" role="img" aria-label={counts.map(([l, n]) => `${l}: ${n}`).join(", ")}>
          {counts.map(([label, n], i) => (
            <div key={label} className="column">
              <span className="column-value">{n}</span>
              <div className="column-track">
                <div
                  className={`column-bar tone-${i}`}
                  style={{ height: `${Math.max(4, (n / maxStatus) * 100)}%`, animationDelay: `${i * 90}ms` }}
                />
              </div>
              <span className="column-label">{label}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="panel chart-panel">
        <div className="panel-heading">
          <div>
            <h2>Questions by topic</h2>
            <p>Coverage of your question bank across topics.</p>
          </div>
          <span className="mono-chip">{data.questions.length} questions</span>
        </div>
        {topics.length ? (
          <div className="bar-chart">
            {topics.map(([topic, n], i) => (
              <div key={topic} className="bar-row">
                <span className="bar-label">{topic}</span>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${(n / maxTopic) * 100}%`, animationDelay: `${i * 50}ms` }} />
                </div>
                <span className="bar-value">{n}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="chart-empty">Add questions to see topic coverage.</p>
        )}
      </section>
    </div>
  );
}
