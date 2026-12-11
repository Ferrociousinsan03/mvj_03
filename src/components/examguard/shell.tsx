import { Link, useHydrated, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import {
  ShieldCheck,
  LayoutDashboard,
  BookOpen,
  Files,
  ClipboardCheck,
  Building2,
  Fingerprint,
  ScanSearch,
  ScrollText,
  Users,
  Settings,
  ChevronDown,
  ChevronRight,
  Bell,
  Search,
  PanelLeft,
  ArrowUpRight,
  LogOut,
  CircleHelp,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { sections, visibleSections, type Workspace } from "@/lib/examguard";
import { GhostMark, BrandWordmark } from "./logo";
import { ThemeToggle } from "./theme-toggle";
const icons = [
  LayoutDashboard,
  BookOpen,
  Files,
  ClipboardCheck,
  Building2,
  Fingerprint,
  ScanSearch,
  ScrollText,
  Users,
  Settings,
];
export function WorkspaceLink({
  section,
  demo,
  children,
  className,
}: {
  section: string;
  demo: boolean;
  children: ReactNode;
  className?: string;
}) {
  return demo ? (
    section === "dashboard" ? (
      <Link to="/preview/$section" params={{ section: "dashboard" }} className={className ?? ""}>
        {children}
      </Link>
    ) : (
      <Link to="/preview/$section" params={{ section }} className={className ?? ""}>
        {children}
      </Link>
    )
  ) : (
    <Link to="/workspace/$section" params={{ section }} className={className ?? ""}>
      {children}
    </Link>
  );
}
export function Shell({
  children,
  section,
  demo,
  data,
  onSearch,
}: {
  children: ReactNode;
  section: string;
  demo: boolean;
  data: Workspace;
  onSearch: (q: string) => void;
}) {
  const [open, setOpen] = useState(false),
    [notifications, setNotifications] = useState(false);
  const hydrated = useHydrated();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const label = sections.find((s) => s.id === section)?.label ?? "Overview";
  const visible = visibleSections(data, demo);
  const groups = [
    { label: "WORKSPACE", items: visible.filter((s) => sections.indexOf(s) < 7) },
    { label: "GOVERNANCE", items: visible.filter((s) => sections.indexOf(s) >= 7) },
  ].filter((g) => g.items.length);
  async function logout() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }
  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? "is-open" : ""}`}>
        <WorkspaceLink section="dashboard" demo={demo} className="brand">
          <span className="brand-mark">
            <GhostMark size={36} />
          </span>
          <BrandWordmark />
        </WorkspaceLink>
        <div className="institution">
          <span className="institution-icon">
            <Building2 size={18} />
          </span>
          <div>
            <strong>{data.institutions[0]?.name ?? "Your institution"}</strong>
            <span>Institution workspace</span>
          </div>
          <ChevronDown size={14} />
        </div>
        <nav aria-label="Main navigation" onClick={() => setOpen(false)}>
          {groups.map((group) => (
            <div key={group.label} className="nav-group">
              <p className="nav-label">{group.label}</p>
              {group.items.map((s) => {
                const Icon = icons[sections.findIndex((x) => x.id === s.id)] ?? LayoutDashboard;
                return (
                  <WorkspaceLink
                    key={s.id}
                    section={s.id}
                    demo={demo}
                    className={`nav-item ${section === s.id ? "active" : ""}`}
                  >
                    <Icon size={19} />
                    <span className="nav-text">{s.label}</span>
                    {s.id === "approvals" && demo && <b className="nav-count">3</b>}
                    <span className="nav-tip" aria-hidden="true">{s.label}</span>
                  </WorkspaceLink>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-box">
            <span>
              <ShieldCheck size={19} />
              <strong>Security, at every step.</strong>
            </span>
            <p>
              Protecting the integrity of
              <br />
              every examination.
            </p>
            <WorkspaceLink section="verification" demo={demo}>
              Explore verification <ArrowUpRight size={14} />
            </WorkspaceLink>
          </div>
          <WorkspaceLink section="settings" demo={demo} className="help-link">
            <CircleHelp size={17} /> Help & documentation <ArrowUpRight size={14} />
          </WorkspaceLink>
          <div className="sidebar-user">
            <span className="avatar">
              {demo ? "AM" : data.email.slice(0, 2).toUpperCase() || "EG"}
            </span>
            <div>
              <strong>{demo ? "Alex Morgan" : data.email || "Your account"}</strong>
              <span>
                {demo
                  ? "Institution Administrator"
                  : data.registration?.requested_role === "exam_applicant"
                    ? "Exam Applicant"
                    : "Institution member"}
              </span>
            </div>
            {!demo && (
              <button aria-label="Sign out" className="icon-button" onClick={logout}>
                <LogOut size={17} />
              </button>
            )}
          </div>
        </div>
      </aside>
      {open && (
        <button
          className="mobile-shade"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
        />
      )}
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="icon-button mobile-only"
              aria-label="Toggle navigation"
              onClick={() => setOpen(!open)}
            >
              <PanelLeft size={18} />
            </button>
            <span>Workspace</span>
            <ChevronRight size={13} />
            <strong>{label}</strong>
          </div>
          <div className="topbar-actions">
            <form
              className="global-search"
              onSubmit={(e) => {
                e.preventDefault();
                onSearch(String(new FormData(e.currentTarget).get("q") ?? ""));
              }}
            >
              <Search size={16} />
              <input
                name="q"
                placeholder="Search papers, questions…"
                aria-label="Search workspace"
              />
              <kbd>↵</kbd>
            </form>
            <span className="environment">
              <span />
              {demo ? "Preview mode" : "Live workspace"}
            </span>
            <ThemeToggle />
            <div className="notification-wrap">
              <button
                aria-label="Notifications"
                className="icon-button notification-button"
                onClick={() => setNotifications(!notifications)}
              >
                <Bell size={19} />
                {demo && <i />}
              </button>
              {notifications && (
                <div className="notification-panel">
                  <strong>Notifications</strong>
                  <p>
                    {demo
                      ? "3 examination papers are awaiting trustee review. Sample notification."
                      : "No new notifications."}
                  </p>
                </div>
              )}
            </div>
            {demo ? (
              <Link to="/auth" className="top-signin">
                Sign in <ArrowUpRight size={14} />
              </Link>
            ) : (
              <span className="avatar small">{data.email.slice(0, 2).toUpperCase() || "EG"}</span>
            )}
          </div>
        </header>
        <main className="main-content">
          {demo && (
            <div className="preview-note">
              <span>
                <span className="preview-dot" /> Preview workspace{" "}
                <span className="preview-note-detail">
                  — Sample data, not live examination records
                </span>
              </span>
              <Link to="/auth">
                Open your workspace <ArrowUpRight size={13} />
              </Link>
            </div>
          )}
          {hydrated && (
            <span className="sr-only" data-testid="workspace-ready">
              Workspace ready
            </span>
          )}
          {children}
          <footer className="page-footer">
            <span>
              <GhostMark size={16} /> Ghost Paper <span>·</span> Secure. Distribute. Verify.
              Investigate.
            </span>
            <span>Academic year 2026–27</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
